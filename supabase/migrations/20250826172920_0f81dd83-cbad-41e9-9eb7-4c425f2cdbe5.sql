-- Update yearly subscription plan pricing to ₹35,000
UPDATE public.subscription_plans 
SET 
  amount = 3500000,  -- ₹35,000 in paise (35000 * 100)
  features = jsonb_build_object(
    'patients_per_month', 2000,
    'features', ARRAY[
      '2000 patients per month',
      '1 month free discount', 
      'All premium features',
      'Priority support'
    ],
    'description', '₹35,000 yearly plan with 1 month free',
    'original_price', 3500000,
    'discount', '1 month free',
    'overage_charges', 'Charges apply if exceeded'
  )
WHERE plan_type = 'yearly';