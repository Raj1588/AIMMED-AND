-- Add hospital_name field to profiles table
ALTER TABLE public.profiles 
ADD COLUMN hospital_name text;

-- Add api_key field to profiles table for medical store sync
ALTER TABLE public.profiles 
ADD COLUMN medical_store_api_key text;