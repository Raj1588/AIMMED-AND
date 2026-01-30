-- Create a security definer function to get user details including email
-- This is needed because we can't access auth.users directly from the client
CREATE OR REPLACE FUNCTION get_all_user_details()
RETURNS TABLE (
  user_id uuid,
  email text,
  full_name text,
  phone text,
  role text,
  is_active boolean,
  created_at timestamptz,
  last_sign_in_at timestamptz,
  subscription_plan text,
  subscription_status text,
  subscription_end_date timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.user_id,
    au.email,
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

-- Update is_admin function to check email domain
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_email text;
  is_admin_role boolean;
BEGIN
  -- Get user email
  SELECT email INTO user_email
  FROM auth.users
  WHERE id = auth.uid();

  -- Check if user has admin role
  SELECT EXISTS (
    SELECT 1 
    FROM user_roles 
    WHERE user_id = auth.uid() 
    AND role = 'admin'
  ) INTO is_admin_role;

  -- Return true only if user has admin role AND email ends with @acceleott.com
  RETURN is_admin_role AND user_email LIKE '%@acceleott.com';
END;
$$;

-- Create function to manage user subscription status
CREATE OR REPLACE FUNCTION manage_user_subscription(
  target_user_id uuid,
  new_status text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only admins with @acceleott.com email can manage subscriptions
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Access denied: Admin privileges required';
  END IF;

  -- Update subscription status
  UPDATE subscriptions
  SET 
    status = new_status,
    updated_at = now()
  WHERE user_id = target_user_id;

  -- Also update user's active status based on subscription
  UPDATE profiles
  SET 
    is_active = CASE 
      WHEN new_status IN ('active', 'trial') THEN true 
      ELSE false 
    END,
    updated_at = now()
  WHERE user_id = target_user_id;
END;
$$;