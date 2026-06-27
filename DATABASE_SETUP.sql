-- Run these SQL commands in Supabase SQL Editor to set up the credits system
-- FIXED: Using TEXT for user_id to work with Clerk authentication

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

-- Create policies for user_credits (bypass for service role)
CREATE POLICY "Service role can manage all credits" ON public.user_credits
  FOR ALL USING (true) WITH CHECK (true);

-- Create an index for faster lookups
CREATE INDEX IF NOT EXISTS user_credits_user_id_idx ON public.user_credits(user_id);

-- Add credit tracking to jobs table (if not already there)
ALTER TABLE public.jobs
ADD COLUMN IF NOT EXISTS credits_used BIGINT DEFAULT 0;

-- Create transaction history table for auditing
CREATE TABLE IF NOT EXISTS public.credit_transactions (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT NOT NULL,
  action TEXT NOT NULL,
  amount BIGINT NOT NULL,
  mode TEXT,
  job_id TEXT,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on credit_transactions
ALTER TABLE public.credit_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role can manage transactions" ON public.credit_transactions
  FOR ALL USING (true) WITH CHECK (true);

-- Create index for transactions
CREATE INDEX IF NOT EXISTS credit_transactions_user_id_idx ON public.credit_transactions(user_id);
CREATE INDEX IF NOT EXISTS credit_transactions_created_at_idx ON public.credit_transactions(created_at);
