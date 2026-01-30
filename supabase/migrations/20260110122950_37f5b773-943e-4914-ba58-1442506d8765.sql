-- Add indexes on created_at fields for performance
CREATE INDEX IF NOT EXISTS idx_patients_created_at ON public.patients(created_at);
CREATE INDEX IF NOT EXISTS idx_patients_created_by ON public.patients(created_by);
CREATE INDEX IF NOT EXISTS idx_appointments_created_at ON public.appointments(created_at);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor_id ON public.appointments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_appointments_appointment_date ON public.appointments(appointment_date);

-- Create analytics function for patients
CREATE OR REPLACE FUNCTION public.get_patient_analytics(
  p_date DATE DEFAULT NULL,
  p_start_date DATE DEFAULT NULL,
  p_end_date DATE DEFAULT NULL,
  p_month INTEGER DEFAULT NULL,
  p_year INTEGER DEFAULT NULL,
  p_user_id UUID DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result JSON;
  total_count BIGINT;
  today_count BIGINT;
  filtered_count BIGINT;
  by_user JSON;
BEGIN
  -- Only admins can access this function
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Access denied: Admin privileges required';
  END IF;

  -- Total patients (all-time)
  SELECT COUNT(*) INTO total_count FROM patients;

  -- Today's patients
  SELECT COUNT(*) INTO today_count 
  FROM patients 
  WHERE DATE(created_at AT TIME ZONE 'UTC') = CURRENT_DATE;

  -- Filtered count based on parameters
  SELECT COUNT(*) INTO filtered_count
  FROM patients
  WHERE 
    (p_date IS NULL OR DATE(created_at AT TIME ZONE 'UTC') = p_date)
    AND (p_start_date IS NULL OR DATE(created_at AT TIME ZONE 'UTC') >= p_start_date)
    AND (p_end_date IS NULL OR DATE(created_at AT TIME ZONE 'UTC') <= p_end_date)
    AND (p_month IS NULL OR EXTRACT(MONTH FROM created_at AT TIME ZONE 'UTC') = p_month)
    AND (p_year IS NULL OR EXTRACT(YEAR FROM created_at AT TIME ZONE 'UTC') = p_year)
    AND (p_user_id IS NULL OR created_by = p_user_id);

  -- Group by user
  SELECT json_agg(user_stats) INTO by_user
  FROM (
    SELECT 
      p.created_by as user_id,
      pr.full_name,
      pr.email,
      COUNT(*) as patient_count
    FROM patients p
    LEFT JOIN profiles pr ON pr.user_id = p.created_by
    WHERE 
      (p_date IS NULL OR DATE(p.created_at AT TIME ZONE 'UTC') = p_date)
      AND (p_start_date IS NULL OR DATE(p.created_at AT TIME ZONE 'UTC') >= p_start_date)
      AND (p_end_date IS NULL OR DATE(p.created_at AT TIME ZONE 'UTC') <= p_end_date)
      AND (p_month IS NULL OR EXTRACT(MONTH FROM p.created_at AT TIME ZONE 'UTC') = p_month)
      AND (p_year IS NULL OR EXTRACT(YEAR FROM p.created_at AT TIME ZONE 'UTC') = p_year)
      AND (p_user_id IS NULL OR p.created_by = p_user_id)
    GROUP BY p.created_by, pr.full_name, pr.email
    ORDER BY patient_count DESC
  ) user_stats;

  result := json_build_object(
    'total', total_count,
    'today', today_count,
    'filtered', filtered_count,
    'by_user', COALESCE(by_user, '[]'::json)
  );

  RETURN result;
END;
$$;

-- Create analytics function for appointments
CREATE OR REPLACE FUNCTION public.get_appointment_analytics(
  p_date DATE DEFAULT NULL,
  p_start_date DATE DEFAULT NULL,
  p_end_date DATE DEFAULT NULL,
  p_month INTEGER DEFAULT NULL,
  p_year INTEGER DEFAULT NULL,
  p_user_id UUID DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result JSON;
  total_count BIGINT;
  today_count BIGINT;
  filtered_count BIGINT;
  by_user JSON;
  by_status JSON;
BEGIN
  -- Only admins can access this function
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Access denied: Admin privileges required';
  END IF;

  -- Total appointments (all-time)
  SELECT COUNT(*) INTO total_count FROM appointments;

  -- Today's appointments
  SELECT COUNT(*) INTO today_count 
  FROM appointments 
  WHERE DATE(created_at AT TIME ZONE 'UTC') = CURRENT_DATE;

  -- Filtered count based on parameters
  SELECT COUNT(*) INTO filtered_count
  FROM appointments
  WHERE 
    (p_date IS NULL OR DATE(created_at AT TIME ZONE 'UTC') = p_date)
    AND (p_start_date IS NULL OR DATE(created_at AT TIME ZONE 'UTC') >= p_start_date)
    AND (p_end_date IS NULL OR DATE(created_at AT TIME ZONE 'UTC') <= p_end_date)
    AND (p_month IS NULL OR EXTRACT(MONTH FROM created_at AT TIME ZONE 'UTC') = p_month)
    AND (p_year IS NULL OR EXTRACT(YEAR FROM created_at AT TIME ZONE 'UTC') = p_year)
    AND (p_user_id IS NULL OR doctor_id = p_user_id);

  -- Group by user (doctor)
  SELECT json_agg(user_stats) INTO by_user
  FROM (
    SELECT 
      a.doctor_id as user_id,
      pr.full_name,
      COUNT(*) as appointment_count
    FROM appointments a
    LEFT JOIN profiles pr ON pr.user_id = a.doctor_id
    WHERE 
      (p_date IS NULL OR DATE(a.created_at AT TIME ZONE 'UTC') = p_date)
      AND (p_start_date IS NULL OR DATE(a.created_at AT TIME ZONE 'UTC') >= p_start_date)
      AND (p_end_date IS NULL OR DATE(a.created_at AT TIME ZONE 'UTC') <= p_end_date)
      AND (p_month IS NULL OR EXTRACT(MONTH FROM a.created_at AT TIME ZONE 'UTC') = p_month)
      AND (p_year IS NULL OR EXTRACT(YEAR FROM a.created_at AT TIME ZONE 'UTC') = p_year)
      AND (p_user_id IS NULL OR a.doctor_id = p_user_id)
    GROUP BY a.doctor_id, pr.full_name
    ORDER BY appointment_count DESC
  ) user_stats;

  -- Group by status
  SELECT json_agg(status_stats) INTO by_status
  FROM (
    SELECT 
      status,
      COUNT(*) as count
    FROM appointments
    WHERE 
      (p_date IS NULL OR DATE(created_at AT TIME ZONE 'UTC') = p_date)
      AND (p_start_date IS NULL OR DATE(created_at AT TIME ZONE 'UTC') >= p_start_date)
      AND (p_end_date IS NULL OR DATE(created_at AT TIME ZONE 'UTC') <= p_end_date)
      AND (p_month IS NULL OR EXTRACT(MONTH FROM created_at AT TIME ZONE 'UTC') = p_month)
      AND (p_year IS NULL OR EXTRACT(YEAR FROM created_at AT TIME ZONE 'UTC') = p_year)
      AND (p_user_id IS NULL OR doctor_id = p_user_id)
    GROUP BY status
    ORDER BY count DESC
  ) status_stats;

  result := json_build_object(
    'total', total_count,
    'today', today_count,
    'filtered', filtered_count,
    'by_user', COALESCE(by_user, '[]'::json),
    'by_status', COALESCE(by_status, '[]'::json)
  );

  RETURN result;
END;
$$;

-- Create combined admin analytics function
CREATE OR REPLACE FUNCTION public.get_admin_analytics(
  p_date DATE DEFAULT NULL,
  p_start_date DATE DEFAULT NULL,
  p_end_date DATE DEFAULT NULL,
  p_month INTEGER DEFAULT NULL,
  p_year INTEGER DEFAULT NULL,
  p_user_id UUID DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  patients_data JSON;
  appointments_data JSON;
  subscriptions_data JSON;
  total_revenue NUMERIC;
BEGIN
  -- Only admins can access this function
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Access denied: Admin privileges required';
  END IF;

  -- Get patient analytics
  patients_data := get_patient_analytics(p_date, p_start_date, p_end_date, p_month, p_year, p_user_id);
  
  -- Get appointment analytics
  appointments_data := get_appointment_analytics(p_date, p_start_date, p_end_date, p_month, p_year, p_user_id);

  -- Get subscription/revenue data
  SELECT COALESCE(SUM(amount), 0) INTO total_revenue
  FROM subscriptions
  WHERE status = 'active';

  SELECT json_build_object(
    'total_active', (SELECT COUNT(*) FROM subscriptions WHERE status = 'active'),
    'total_trial', (SELECT COUNT(*) FROM subscriptions WHERE status = 'trial'),
    'total_expired', (SELECT COUNT(*) FROM subscriptions WHERE status = 'expired'),
    'total_revenue', total_revenue
  ) INTO subscriptions_data;

  RETURN json_build_object(
    'patients', patients_data,
    'appointments', appointments_data,
    'subscriptions', subscriptions_data,
    'generated_at', NOW()
  );
END;
$$;