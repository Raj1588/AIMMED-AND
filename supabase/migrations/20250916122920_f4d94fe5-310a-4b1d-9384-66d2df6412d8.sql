-- Update the existing handle_new_user function to also create admin notifications
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  admin_user_id uuid;
BEGIN
  -- Insert profile for new user (existing functionality)
  INSERT INTO public.profiles (
    user_id, 
    full_name, 
    username, 
    role,
    specialization,
    license_number,
    lab_name
  )
  VALUES (
    NEW.id, 
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'username', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'role', 'doctor')::user_role,
    COALESCE(NEW.raw_user_meta_data ->> 'specialization', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'license_number', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'lab_name', '')
  );

  -- Create notification for all admin users about the new signup
  FOR admin_user_id IN 
    SELECT user_id FROM public.profiles WHERE role = 'admin'
  LOOP
    INSERT INTO public.notifications (
      user_id,
      title,
      message,
      type,
      related_table,
      related_id
    ) VALUES (
      admin_user_id,
      'New User Registration',
      'A new user "' || COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.email, 'Unknown User') || 
      '" has registered with role: ' || COALESCE(NEW.raw_user_meta_data ->> 'role', 'doctor'),
      'user_registration',
      'profiles',
      NEW.id
    );
  END LOOP;

  RETURN NEW;
END;
$$;