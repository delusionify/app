import { auth } from '@clerk/nextjs/server'
import { createClient } from '@supabase/supabase-js'
import { performFaceSwap } from '@/lib/faceswap'
import { NextRequest, NextResponse } from 'next/server'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

interface GenerateRequest {
  mode: 'template' | 'custom' | 'image_transform' | 'video_transform'
  selfie_url: string
  template_id?: string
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

    if (body.mode === 'template' && !body.template_id) {
      return NextResponse.json(
        { error: 'Template ID is required for template mode' },
        { status: 400 }
      )
    }

    if ((body.mode === 'image_transform' || body.mode === 'video_transform') && !body.reference_url) {
      return NextResponse.json(
        { error: 'Reference URL is required for transform modes' },
        { status: 400 }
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

    // Process based on mode
    let outputUrl: string | null = null
    let error: string | null = null

    try {
      if (body.mode === 'template') {
        // Get template image
        const { data: template, error: templateError } = await supabase
          .from('template_images')
          .select('storage_url')
          .eq('id', body.template_id)
          .single()

        if (templateError || !template) {
          throw new Error('Template not found')
        }

        // Perform face swap
        const result = await performFaceSwap({
          selfieUrl: body.selfie_url,
          templateUrl: template.storage_url,
        })

        outputUrl = result.imageUrl
      } else if (body.mode === 'custom') {
        // Custom prompt generation would use FLUX + InsightFace
        // TODO: Implement with Replicate API and custom_prompt
        error = 'Custom mode not yet implemented'
      } else if (body.mode === 'image_transform') {
        // Image transformation using reference URL
        // TODO: Implement face mapping and style transfer
        error = 'Image transform mode not yet implemented'
      } else if (body.mode === 'video_transform') {
        // Video transformation using reference video URL
        // TODO: Implement with video processing pipeline
        error = 'Video transform mode not yet implemented'
      }
    } catch (processError) {
      error = processError instanceof Error ? processError.message : 'Unknown error'
    }

    // Update job with result
    const { error: updateError } = await supabase
      .from('jobs')
      .update({
        status: error ? 'failed' : 'completed',
        output_image_url: outputUrl,
        error_message: error,
        updated_at: new Date().toISOString(),
      })
      .eq('id', job.id)

    if (updateError) {
      console.error('Failed to update job:', updateError)
    }

    return NextResponse.json({
      jobId: job.id,
      status: error ? 'failed' : 'completed',
      outputUrl,
      error,
    })
  } catch (error) {
    console.error('Generation error:', error)
    return NextResponse.json(
      { error: 'Generation failed' },
      { status: 500 }
    )
  }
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
