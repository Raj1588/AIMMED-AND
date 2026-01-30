-- Fix subscriptions plan_type constraint to match available plans
ALTER TABLE public.subscriptions DROP CONSTRAINT IF EXISTS subscriptions_plan_type_check;

-- Allow both legacy and new plan identifiers
ALTER TABLE public.subscriptions
ADD CONSTRAINT subscriptions_plan_type_check
CHECK (
  plan_type = ANY (ARRAY[
    'monthly',
    'yearly',
    'monthly_3000',
    'yearly_36000',
    'monthly_unlimited',
    'pay_per_patient'
  ])
);
