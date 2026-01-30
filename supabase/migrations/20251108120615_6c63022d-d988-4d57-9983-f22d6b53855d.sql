-- Update is_admin function to only allow 2 specific emails
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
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

  -- Return true only if user has admin role AND email is one of the 2 allowed emails
  RETURN is_admin_role AND (
    user_email = 'rajchaudhary@acceleott.com' OR 
    user_email = 'darpan.pushkarna@acceleott.com'
  );
END;
$function$;

-- Create function to delete users (admin only)
CREATE OR REPLACE FUNCTION public.admin_delete_user(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- Only admins can delete users
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Access denied: Admin privileges required';
  END IF;

  -- Delete from auth.users (this will cascade to profiles and other tables)
  DELETE FROM auth.users WHERE id = target_user_id;
END;
$function$;