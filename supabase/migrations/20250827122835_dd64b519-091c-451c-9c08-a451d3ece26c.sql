-- Clear existing plans and add specific plans for lab technicians
DELETE FROM public.subscription_plans;

-- Insert the two plans for lab technicians
INSERT INTO public.subscription_plans (plan_name, plan_type, amount, duration_months, features, is_active) VALUES
(
  'Lab Monthly Plan',
  'monthly',
  80000, -- 800 INR in paise
  1,
  '{"features": ["Lab result uploads", "Patient data access", "Communication with doctors", "Basic support"], "description": "₹800 per month for lab technicians"}'::jsonb,
  true
),
(
  'Lab Yearly Plan',
  'yearly',
  800000, -- 8000 INR in paise (discounted from 9600)
  12,
  '{"features": ["Lab result uploads", "Patient data access", "Communication with doctors", "Priority support", "Save ₹1600 annually"], "description": "₹8000 per year (Save ₹1600)", "original_price": 960000, "discount_amount": 160000}'::jsonb,
  true
);