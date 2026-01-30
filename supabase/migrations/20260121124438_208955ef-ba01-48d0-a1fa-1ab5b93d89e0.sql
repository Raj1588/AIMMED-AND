-- Create a function to get daily user analytics for admin dashboard
-- This provides a date-wise breakdown of patients and appointments per user
-- without exposing any patient PII (only counts)

CREATE OR REPLACE FUNCTION public.get_daily_user_analytics(
  p_start_date date DEFAULT (CURRENT_DATE - INTERVAL '30 days')::date,
  p_end_date date DEFAULT CURRENT_DATE,
  p_user_id uuid DEFAULT NULL
)
RETURNS TABLE (
  analytics_date date,
  user_id uuid,
  user_name text,
  user_email text,
  user_role text,
  patients_added bigint,
  appointments_created bigint,
  subscription_plan text,
  subscription_status text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only admins can access this function
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Access denied: Admin privileges required';
  END IF;

  RETURN QUERY
  WITH date_series AS (
    SELECT generate_series(p_start_date, p_end_date, '1 day'::interval)::date AS the_date
  ),
  users_with_roles AS (
    SELECT DISTINCT
      p.user_id,
      p.full_name,
      COALESCE(string_agg(DISTINCT ur.role::text, ', '), 'No role') as roles
    FROM profiles p
    LEFT JOIN user_roles ur ON ur.user_id = p.user_id
    WHERE p_user_id IS NULL OR p.user_id = p_user_id
    GROUP BY p.user_id, p.full_name
  ),
  daily_patients AS (
    SELECT 
      DATE(pat.created_at AT TIME ZONE 'UTC') as created_date,
      pat.created_by,
      COUNT(*) as patient_count
    FROM patients pat
    WHERE DATE(pat.created_at AT TIME ZONE 'UTC') BETWEEN p_start_date AND p_end_date
      AND (p_user_id IS NULL OR pat.created_by = p_user_id)
    GROUP BY DATE(pat.created_at AT TIME ZONE 'UTC'), pat.created_by
  ),
  daily_appointments AS (
    SELECT 
      DATE(apt.created_at AT TIME ZONE 'UTC') as created_date,
      apt.doctor_id,
      COUNT(*) as appointment_count
    FROM appointments apt
    WHERE DATE(apt.created_at AT TIME ZONE 'UTC') BETWEEN p_start_date AND p_end_date
      AND (p_user_id IS NULL OR apt.doctor_id = p_user_id)
    GROUP BY DATE(apt.created_at AT TIME ZONE 'UTC'), apt.doctor_id
  )
  SELECT 
    ds.the_date as analytics_date,
    uwr.user_id,
    uwr.full_name as user_name,
    au.email::text as user_email,
    uwr.roles as user_role,
    COALESCE(dp.patient_count, 0) as patients_added,
    COALESCE(da.appointment_count, 0) as appointments_created,
    COALESCE(s.plan_type, 'No Plan') as subscription_plan,
    COALESCE(s.status, 'none') as subscription_status
  FROM date_series ds
  CROSS JOIN users_with_roles uwr
  LEFT JOIN auth.users au ON au.id = uwr.user_id
  LEFT JOIN daily_patients dp ON dp.created_date = ds.the_date AND dp.created_by = uwr.user_id
  LEFT JOIN daily_appointments da ON da.created_date = ds.the_date AND da.doctor_id = uwr.user_id
  LEFT JOIN subscriptions s ON s.user_id = uwr.user_id
  WHERE COALESCE(dp.patient_count, 0) > 0 OR COALESCE(da.appointment_count, 0) > 0
  ORDER BY ds.the_date DESC, uwr.full_name;
END;
$$;

-- Create a summary function for totals per user across a date range
CREATE OR REPLACE FUNCTION public.get_user_summary_analytics(
  p_start_date date DEFAULT (CURRENT_DATE - INTERVAL '30 days')::date,
  p_end_date date DEFAULT CURRENT_DATE,
  p_user_id uuid DEFAULT NULL
)
RETURNS TABLE (
  user_id uuid,
  user_name text,
  user_email text,
  user_role text,
  total_patients bigint,
  total_appointments bigint,
  subscription_plan text,
  subscription_status text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only admins can access this function
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Access denied: Admin privileges required';
  END IF;

  RETURN QUERY
  SELECT 
    p.user_id,
    p.full_name as user_name,
    au.email::text as user_email,
    COALESCE(string_agg(DISTINCT ur.role::text, ', '), 'No role') as user_role,
    COALESCE((
      SELECT COUNT(*) 
      FROM patients pat 
      WHERE pat.created_by = p.user_id 
        AND DATE(pat.created_at AT TIME ZONE 'UTC') BETWEEN p_start_date AND p_end_date
    ), 0) as total_patients,
    COALESCE((
      SELECT COUNT(*) 
      FROM appointments apt 
      WHERE apt.doctor_id = p.user_id 
        AND DATE(apt.created_at AT TIME ZONE 'UTC') BETWEEN p_start_date AND p_end_date
    ), 0) as total_appointments,
    COALESCE(s.plan_type, 'No Plan') as subscription_plan,
    COALESCE(s.status, 'none') as subscription_status
  FROM profiles p
  LEFT JOIN auth.users au ON au.id = p.user_id
  LEFT JOIN user_roles ur ON ur.user_id = p.user_id
  LEFT JOIN subscriptions s ON s.user_id = p.user_id
  WHERE (p_user_id IS NULL OR p.user_id = p_user_id)
  GROUP BY p.user_id, p.full_name, au.email, s.plan_type, s.status
  ORDER BY (
    COALESCE((SELECT COUNT(*) FROM patients pat WHERE pat.created_by = p.user_id AND DATE(pat.created_at AT TIME ZONE 'UTC') BETWEEN p_start_date AND p_end_date), 0) +
    COALESCE((SELECT COUNT(*) FROM appointments apt WHERE apt.doctor_id = p.user_id AND DATE(apt.created_at AT TIME ZONE 'UTC') BETWEEN p_start_date AND p_end_date), 0)
  ) DESC;
END;
$$;