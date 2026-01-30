-- Drop the old check constraint
ALTER TABLE subscription_plans DROP CONSTRAINT IF EXISTS subscription_plans_plan_type_check;

-- Add new check constraint with all plan types
ALTER TABLE subscription_plans ADD CONSTRAINT subscription_plans_plan_type_check 
CHECK (plan_type = ANY (ARRAY['monthly'::text, 'yearly'::text, 'per_patient'::text, 'monthly_3000'::text, 'yearly_36000'::text, 'monthly_unlimited'::text]));

-- Deactivate old doctor plans
UPDATE subscription_plans 
SET is_active = false 
WHERE role = 'doctor' OR plan_name LIKE 'Doctor%';

-- Insert the three correct doctor plans
INSERT INTO subscription_plans (
  plan_name, 
  plan_type, 
  amount, 
  duration_months, 
  patient_limit, 
  overage_rate, 
  is_active, 
  role
) VALUES 
  -- Plan 1: Monthly ₹3,000 with 3000 patient limit
  (
    'Monthly Plan',
    'monthly_3000',
    300000, -- ₹3,000 in paise
    1,
    3000,
    NULL,
    true,
    'doctor'
  ),
  -- Plan 2: Yearly ₹24,000 with 3000 patient limit  
  (
    'Yearly Plan',
    'yearly_36000',
    2400000, -- ₹24,000 in paise
    12,
    3000,
    NULL,
    true,
    'doctor'
  ),
  -- Plan 3: Pay Per Patient ₹2/patient unlimited
  (
    'Pay Per Patient',
    'monthly_unlimited',
    0, -- No base amount, pay per use
    1,
    NULL, -- Unlimited patients
    2.00, -- ₹2 per patient
    true,
    'doctor'
  )
ON CONFLICT DO NOTHING;