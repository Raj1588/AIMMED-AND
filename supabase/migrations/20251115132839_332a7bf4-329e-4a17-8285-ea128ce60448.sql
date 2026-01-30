-- Restrict subscription_plans access to authenticated users only
-- This prevents competitors from seeing your pricing strategy

-- Drop existing public read policy
DROP POLICY IF EXISTS "public_read_plans" ON public.subscription_plans;

-- Create new policy for authenticated users only
CREATE POLICY "authenticated_users_can_view_plans"
ON public.subscription_plans
FOR SELECT
TO authenticated
USING (true);