-- First, let's see what plan types are currently allowed
-- Let me try a different approach - let's modify the constraint to allow the new plan type
ALTER TABLE public.subscription_plans DROP CONSTRAINT IF EXISTS subscription_plans_plan_type_check;

-- Add a new constraint that allows our desired plan types
ALTER TABLE public.subscription_plans ADD CONSTRAINT subscription_plans_plan_type_check 
CHECK (plan_type IN ('monthly', 'yearly', 'per_patient'));

-- Now clear existing plans and add the new ones
DELETE FROM public.subscription_plans;

-- Insert the 3 new subscription plans
INSERT INTO public.subscription_plans (plan_name, plan_type, amount, duration_months, features, is_active) VALUES
(
  'Yearly Plan', 
  'yearly', 
  3850000, -- ₹38,500 in paisa (38500 * 100)
  12, 
  '{"patients_per_month": 2000, "original_price": 4200000, "discount": "1 month free", "overage_charges": "Charges apply if exceeded", "description": "₹42,000 yearly plan with 1 month free - Total payable ₹38,500", "features": ["2000 patients per month", "1 month free discount", "All premium features", "Priority support"]}'::jsonb,
  true
),
(
  'Monthly Plan', 
  'monthly', 
  350000, -- ₹3,500 in paisa (3500 * 100)
  1, 
  '{"patients_per_month": 2000, "overage_charges": "Charges apply if exceeded", "description": "₹3,500 per month with 2000 patients limit", "features": ["2000 patients per month", "All premium features", "Email support"]}'::jsonb,
  true
),
(
  'Pay Per Patient', 
  'per_patient', 
  200, -- ₹2 in paisa (2 * 100)
  1, 
  '{"rate_per_patient": 200, "no_monthly_limit": true, "description": "₹2 per patient - No monthly limits", "features": ["Pay as you go", "No monthly limits", "Perfect for small practices", "Basic support"]}'::jsonb,
  true
);