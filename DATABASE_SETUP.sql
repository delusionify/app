-- Run these SQL commands in Supabase SQL Editor to set up the credits system

-- Create user_credits table
CREATE TABLE IF NOT EXISTS public.user_credits (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE,
  credits BIGINT NOT NULL DEFAULT 0,
  total_purchased BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.user_credits ENABLE ROW LEVEL SECURITY;

-- Create policies for user_credits
CREATE POLICY "Users can read their own credits" ON public.user_credits
  FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Service role can manage all credits" ON public.user_credits
  USING (TRUE) WITH CHECK (TRUE);

-- Create an index for faster lookups
CREATE INDEX IF NOT EXISTS user_credits_user_id_idx ON public.user_credits(user_id);

-- Add credit tracking to jobs table (if not already there)
ALTER TABLE public.jobs
ADD COLUMN IF NOT EXISTS credits_used BIGINT DEFAULT 0;

-- Create transaction history table for auditing
CREATE TABLE IF NOT EXISTS public.credit_transactions (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT NOT NULL,
  action TEXT NOT NULL, -- 'purchase', 'deduct', 'refund'
  amount BIGINT NOT NULL,
  mode TEXT, -- 'template', 'custom', 'image_transform', 'video_transform'
  job_id TEXT,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Enable RLS on credit_transactions
ALTER TABLE public.credit_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read their own transactions" ON public.credit_transactions
  FOR SELECT USING (auth.uid()::text = user_id);

-- Create index for transactions
CREATE INDEX IF NOT EXISTS credit_transactions_user_id_idx ON public.credit_transactions(user_id);
CREATE INDEX IF NOT EXISTS credit_transactions_created_at_idx ON public.credit_transactions(created_at);
