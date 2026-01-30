-- Update the lab technician plans to only include lab results upload and basic support
UPDATE public.subscription_plans 
SET features = '{"features": ["Lab results upload", "Basic support"], "description": "₹800 per month for lab technicians"}'::jsonb
WHERE plan_type = 'monthly';

UPDATE public.subscription_plans 
SET features = '{"features": ["Lab results upload", "Basic support"], "description": "₹8000 per year (Save ₹1600)", "original_price": 960000, "discount_amount": 160000}'::jsonb
WHERE plan_type = 'yearly';