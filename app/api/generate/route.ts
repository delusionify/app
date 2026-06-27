import { auth } from '@clerk/nextjs/server'
import { createClient } from '@supabase/supabase-js'
import { performFaceSwap } from '@/lib/faceswap'
import { generateImageWithFLUX, createPrediction, FLUX_KONTEXT_PRO_MODEL } from '@/lib/replicate'
import { NextRequest, NextResponse } from 'next/server'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

interface GenerateRequest {
  mode: 'template' | 'custom' | 'image_transform' | 'video_transform'
  selfie_url: string
  template_id?: string
  template_url?: string
  custom_prompt?: string
  reference_url?: string
  is_video?: boolean
  dimensions?: string
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body: GenerateRequest = await request.json()

    // Validate input
    if (!body.selfie_url) {
      return NextResponse.json(
        { error: 'Selfie image is required' },
        { status: 400 }
      )
    }

    if (body.mode === 'template' && !body.template_id && !body.template_url) {
      return NextResponse.json(
        { error: 'Template ID or URL is required for template mode' },
        { status: 400 }
      )
    }

    if (body.mode === 'custom' && !body.custom_prompt) {
      return NextResponse.json(
        { error: 'Custom prompt is required for custom mode' },
        { status: 400 }
      )
    }

    if ((body.mode === 'image_transform' || body.mode === 'video_transform') && !body.reference_url) {
      return NextResponse.json(
        { error: 'Reference URL is required for transform modes' },
        { status: 400 }
      )
    }

    // Credit costs per generation
    const GENERATION_COSTS = {
      template: 1,
      custom: 2,
      image_transform: 3,
      video_transform: 5,
    }

    const cost = GENERATION_COSTS[body.mode as keyof typeof GENERATION_COSTS]

    // Check and deduct credits
    const { data: creditData, error: creditFetchError } = await supabase
      .from('user_credits')
      .select('credits')
      .eq('user_id', userId)
      .single()

    if (creditFetchError?.code === 'PGRST116') {
      return NextResponse.json(
        { error: 'No credits. Please purchase credits to continue.' },
        { status: 402 }
      )
    }

    if ((creditData?.credits || 0) < cost) {
      return NextResponse.json(
        { error: `Insufficient credits. This generation costs ${cost} credits.` },
        { status: 402 }
      )
    }

    // Deduct credits
    const { error: deductError } = await supabase
      .from('user_credits')
      .update({
        credits: (creditData.credits || 0) - cost,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', userId)

    if (deductError) {
      return NextResponse.json(
        { error: 'Failed to deduct credits' },
        { status: 500 }
      )
    }

    // Create job record
    const { data: job, error: jobError } = await supabase
      .from('jobs')
      .insert({
        user_id: userId,
        mode: body.mode,
        status: 'processing',
        selfie_url: body.selfie_url,
        input_template: body.template_id || null,
        input_prompt: body.custom_prompt || null,
        input_video_url: body.reference_url || null,
        output_dimensions: body.dimensions || null,
      })
      .select()
      .single()

    if (jobError) {
      return NextResponse.json(
        { error: 'Failed to create job' },
        { status: 500 }
      )
    }

    // Queue generation in background
    processGeneration(job.id, userId, body, supabase).catch(error => {
      console.error('Background generation error:', error)
    })

    // Return job ID immediately - generation happens asynchronously
    return NextResponse.json({
      jobId: job.id,
      status: 'processing',
      message: 'Generation started. Check back soon.',
    })
  } catch (error) {
    console.error('Generation error:', error)
    return NextResponse.json(
      { error: 'Generation failed' },
      { status: 500 }
    )
  }
}

// Background processing function
async function processGeneration(
  jobId: string,
  userId: string,
  body: GenerateRequest,
  supabase: ReturnType<typeof createClient>
) {
  let outputUrl: string | null = null
  let errorMessage: string | null = null

  try {
    if (body.mode === 'template') {
      // Use template URL directly (from Image_library)
      let templateUrl = body.template_url || body.template_id
      if (!templateUrl) {
        throw new Error('Template URL or ID is required')
      }

      // Convert relative URLs to absolute
      if (templateUrl.startsWith('/')) {
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
        templateUrl = `${appUrl}${templateUrl}`
      }

      // Perform face swap
      const result = await performFaceSwap({
        selfieUrl: body.selfie_url,
        templateUrl: templateUrl,
      })

      outputUrl = result.imageUrl
    } else if (body.mode === 'custom') {
      // Generate with FLUX using custom prompt
      const prediction = await createPrediction(FLUX_KONTEXT_PRO_MODEL, {
        prompt: body.custom_prompt,
        image_prompt_weight: 0.5,
        num_inference_steps: 25,
        guidance_scale: 7.5,
        height: parseInt(body.dimensions?.split('x')[1] || '1024'),
        width: parseInt(body.dimensions?.split('x')[0] || '1024'),
      })

      // Poll until complete
      let current = prediction
      let attempts = 0
      while ((current.status === 'starting' || current.status === 'processing') && attempts < 120) {
        await new Promise(resolve => setTimeout(resolve, 5000))
        const { getPrediction } = await import('@/lib/replicate')
        current = await getPrediction(current.id)
        attempts++
      }

      if (current.status !== 'succeeded') {
        throw new Error(`FLUX generation failed: ${current.error}`)
      }

      outputUrl = Array.isArray(current.output) ? current.output[0] : current.output as string
    } else if (body.mode === 'image_transform') {
      // Use face swap on reference image
      const result = await performFaceSwap({
        selfieUrl: body.selfie_url,
        templateUrl: body.reference_url!,
      })

      outputUrl = result.imageUrl
    } else if (body.mode === 'video_transform') {
      // For video, we would use LivePortrait or Kling (stub for now)
      throw new Error('Video generation coming soon')
    }
  } catch (error) {
    errorMessage = error instanceof Error ? error.message : 'Unknown error'
  }

  // Update job with result
  await supabase
    .from('jobs')
    .update({
      status: errorMessage ? 'failed' : 'completed',
      output_image_url: outputUrl,
      error_message: errorMessage,
      updated_at: new Date().toISOString(),
    })
    .eq('id', jobId)
}

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const jobId = request.nextUrl.searchParams.get('jobId')

    if (!jobId) {
      // Return all jobs for user
      const { data: jobs, error } = await supabase
        .from('jobs')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50)

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
      }

      return NextResponse.json(jobs)
    } else {
      // Return specific job
      const { data: job, error } = await supabase
        .from('jobs')
        .select('*')
        .eq('id', jobId)
        .eq('user_id', userId)
        .single()

      if (error) {
        return NextResponse.json(
          { error: 'Job not found' },
          { status: 404 }
        )
      }

      return NextResponse.json(job)
    }
  } catch (error) {
    console.error('Fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch jobs' },
      { status: 500 }
    )
  }
}
