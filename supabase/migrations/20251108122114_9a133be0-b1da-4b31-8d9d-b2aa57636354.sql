-- Grant admin role to the two authorized admin users
-- This inserts admin roles for rajchaudhary@acceleott.com and darpan.pushkarna@acceleott.com

INSERT INTO public.user_roles (user_id, role)
SELECT 
  au.id,
  'admin'::app_role
FROM auth.users au
WHERE au.email IN ('rajchaudhary@acceleott.com', 'darpan.pushkarna@acceleott.com')
ON CONFLICT (user_id, role) DO NOTHING;
