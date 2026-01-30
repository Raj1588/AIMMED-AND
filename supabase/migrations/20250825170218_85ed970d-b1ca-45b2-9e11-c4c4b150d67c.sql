-- Clear existing subscription plans and add the new ones with valid plan types
DELETE FROM public.subscription_plans;

-- Insert the 3 new subscription plans
INSERT INTO public.subscription_plans (plan_name, plan_type, amount, duration_months, features, is_active) VALUES
(
  'Yearly Plan', 
  'premium', 
  3850000, -- ₹38,500 in paisa (38500 * 100)
  12, 
  '{"patients_per_month": 2000, "original_price": 4200000, "discount": "1 month free", "overage_charges": "Charges apply if exceeded", "description": "₹42,000 yearly plan with 1 month free - Total payable ₹38,500", "billing_type": "yearly"}'::jsonb,
  true
),
(
  'Monthly Plan', 
  'basic', 
  350000, -- ₹3,500 in paisa (3500 * 100)
  1, 
  '{"patients_per_month": 2000, "overage_charges": "Charges apply if exceeded", "description": "₹3,500 per month with 2000 patients limit", "billing_type": "monthly"}'::jsonb,
  true
),
(
  'Pay Per Patient', 
  'standard', 
  200, -- ₹2 in paisa (2 * 100)
  1, 
  '{"rate_per_patient": 200, "no_monthly_limit": true, "description": "₹2 per patient - No monthly limits", "billing_type": "per_patient"}'::jsonb,
  true
);