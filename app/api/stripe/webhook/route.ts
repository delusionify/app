import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
})

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

export async function POST(request: NextRequest) {
  const body = await request.text()

  const signature = request.headers.get('stripe-signature')

  if (!signature) {
    return NextResponse.json({ error: 'No signature' }, { status: 400 })
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (error) {
    console.error('Webhook signature verification failed:', error)
    return NextResponse.json(
      { error: 'Webhook signature verification failed' },
      { status: 400 }
    )
  }

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session

      if (session.client_reference_id) {
        const userId = session.client_reference_id
        const credits = parseInt(session.metadata?.credits || '0')

        // Add credits to user
        const { data: user, error: userError } = await supabase
          .from('user_credits')
          .select('credits')
          .eq('user_id', userId)
          .single()

        if (userError?.code === 'PGRST116') {
          // User doesn't exist, create new
          await supabase.from('user_credits').insert({
            user_id: userId,
            credits,
            total_purchased: credits,
          })
        } else if (!userError) {
          // User exists, add credits
          await supabase
            .from('user_credits')
            .update({
              credits: (user.credits || 0) + credits,
              total_purchased: (user.total_purchased || 0) + credits,
              updated_at: new Date().toISOString(),
            })
            .eq('user_id', userId)
        }
      }
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook processing error:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}
