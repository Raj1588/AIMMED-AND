-- Add role field to subscription_plans table
ALTER TABLE public.subscription_plans 
ADD COLUMN IF NOT EXISTS role text;

-- Add patient_limit and overage_rate columns for doctor plans
ALTER TABLE public.subscription_plans 
ADD COLUMN IF NOT EXISTS patient_limit integer,
ADD COLUMN IF NOT EXISTS overage_rate numeric(10,2);

-- Insert Doctor plans
INSERT INTO public.subscription_plans (plan_name, plan_type, amount, duration_months, role, patient_limit, overage_rate, features, is_active)
VALUES 
  ('Doctor Monthly', 'monthly', 200000, 1, 'doctor', 3000, 2.00, 
   '{"Patient limit": "3,000 patients/month", "Overage": "₹2 per additional patient", "Support": "Priority support"}', 
   true),
  ('Doctor Yearly', 'yearly', 2000000, 12, 'doctor', 3000, 2.00, 
   '{"Patient limit": "3,000 patients/month", "Overage": "₹2 per additional patient", "Support": "Priority support", "Savings": "Save ₹4,000 per year"}', 
   true),
  ('Lab Technician Monthly', 'monthly', 50000, 1, 'lab_technician', NULL, NULL, 
   '{"Full Access": "Complete lab management", "Support": "Standard support"}', 
   true),
  ('Lab Technician Yearly', 'yearly', 600000, 12, 'lab_technician', NULL, NULL, 
   '{"Full Access": "Complete lab management", "Support": "Standard support", "Savings": "Save ₹6,000 per year"}', 
   true)
ON CONFLICT DO NOTHING;

-- Update existing plans if any to set default role
UPDATE public.subscription_plans 
SET role = 'doctor' 
WHERE role IS NULL AND plan_name NOT LIKE '%Lab%';