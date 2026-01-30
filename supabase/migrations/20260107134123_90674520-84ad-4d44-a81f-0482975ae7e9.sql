-- Add medical_store_api_url column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS medical_store_api_url TEXT;