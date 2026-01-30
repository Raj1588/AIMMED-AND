-- Fix the get_patient_analytics function to remove pr.email reference
CREATE OR REPLACE FUNCTION public.get_patient_analytics(p_date date DEFAULT NULL::date, p_start_date date DEFAULT NULL::date, p_end_date date DEFAULT NULL::date, p_month integer DEFAULT NULL::integer, p_year integer DEFAULT NULL::integer, p_user_id uuid DEFAULT NULL::uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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

  -- Group by user (fixed: use auth.users for email)
  SELECT json_agg(user_stats) INTO by_user
  FROM (
    SELECT 
      p.created_by as user_id,
      pr.full_name,
      au.email::text as email,
      COUNT(*) as patient_count
    FROM patients p
    LEFT JOIN profiles pr ON pr.user_id = p.created_by
    LEFT JOIN auth.users au ON au.id = p.created_by
    WHERE 
      (p_date IS NULL OR DATE(p.created_at AT TIME ZONE 'UTC') = p_date)
      AND (p_start_date IS NULL OR DATE(p.created_at AT TIME ZONE 'UTC') >= p_start_date)
      AND (p_end_date IS NULL OR DATE(p.created_at AT TIME ZONE 'UTC') <= p_end_date)
      AND (p_month IS NULL OR EXTRACT(MONTH FROM p.created_at AT TIME ZONE 'UTC') = p_month)
      AND (p_year IS NULL OR EXTRACT(YEAR FROM p.created_at AT TIME ZONE 'UTC') = p_year)
      AND (p_user_id IS NULL OR p.created_by = p_user_id)
    GROUP BY p.created_by, pr.full_name, au.email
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
$function$;