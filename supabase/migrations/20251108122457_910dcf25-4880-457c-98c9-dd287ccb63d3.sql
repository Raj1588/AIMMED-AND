-- Fix the get_all_user_details function to handle varchar to text conversion
DROP FUNCTION IF EXISTS public.get_all_user_details();

CREATE OR REPLACE FUNCTION public.get_all_user_details()
RETURNS TABLE(
  user_id uuid,
  email text,
  full_name text,
  phone text,
  role text,
  is_active boolean,
  created_at timestamp with time zone,
  last_sign_in_at timestamp with time zone,
  subscription_plan text,
  subscription_status text,
  subscription_end_date timestamp with time zone
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.user_id,
    au.email::text,  -- Cast varchar to text
    p.full_name,
    p.phone,
    COALESCE(string_agg(DISTINCT ur.role::text, ', '), 'No role') as role,
    p.is_active,
    p.created_at,
    au.last_sign_in_at,
    s.plan_type as subscription_plan,
    s.status as subscription_status,
    s.subscription_end_date
  FROM profiles p
  LEFT JOIN auth.users au ON au.id = p.user_id
  LEFT JOIN user_roles ur ON ur.user_id = p.user_id
  LEFT JOIN subscriptions s ON s.user_id = p.user_id
  GROUP BY p.user_id, au.email, p.full_name, p.phone, p.is_active, p.created_at, 
           au.last_sign_in_at, s.plan_type, s.status, s.subscription_end_date;
END;
$$;
