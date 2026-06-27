import { auth } from '@clerk/nextjs/server'
import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const GENERATION_COSTS = {
  template: 1,
  custom: 2,
  image_transform: 3,
  video_transform: 5,
}

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: creditData, error } = await supabase
      .from('user_credits')
      .select('credits, total_purchased')
      .eq('user_id', userId) // userId from Clerk is already a UUID
      .single()

    if (error?.code === 'PGRST116') {
      // User doesn't have credits yet
      return NextResponse.json({
        credits: 0,
        total_purchased: 0,
      })
    }

    if (error) {
      throw error
    }

    return NextResponse.json(creditData)
  } catch (error) {
    console.error('Credits fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch credits' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { action, mode } = await request.json()

    if (action === 'deduct') {
      if (!mode || !GENERATION_COSTS[mode as keyof typeof GENERATION_COSTS]) {
        return NextResponse.json({ error: 'Invalid generation mode' }, { status: 400 })
      }

      const cost = GENERATION_COSTS[mode as keyof typeof GENERATION_COSTS]

      // Get current credits
      const { data: creditData, error: fetchError } = await supabase
        .from('user_credits')
        .select('credits')
        .eq('user_id', userId)
        .single()

      if (fetchError?.code === 'PGRST116') {
        return NextResponse.json({ error: 'Insufficient credits' }, { status: 402 })
      }

      if (fetchError) {
        throw fetchError
      }

      if ((creditData?.credits || 0) < cost) {
        return NextResponse.json({ error: 'Insufficient credits' }, { status: 402 })
      }

      // Deduct credits
      const { data: updated, error: updateError } = await supabase
        .from('user_credits')
        .update({
          credits: (creditData.credits || 0) - cost,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', userId)
        .select()
        .single()

      if (updateError) {
        throw updateError
      }

      return NextResponse.json({
        success: true,
        credits_remaining: updated.credits,
        credits_deducted: cost,
      })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Credits operation error:', error)
    return NextResponse.json(
      { error: 'Credits operation failed' },
      { status: 500 }
    )
  }
}
