-- Fix infinite recursion in RLS between patients and lab_requests causing INSERT failures on lab_requests
-- Create a SECURITY DEFINER helper that avoids referencing lab_requests unless the user is a lab technician
CREATE OR REPLACE FUNCTION public.lab_tech_can_view_patient(p_patient_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  is_lab_tech boolean;
BEGIN
  -- First, check if current user is a lab technician
  SELECT EXISTS (
    SELECT 1 FROM public.profiles pr
    WHERE pr.user_id = auth.uid() AND pr.role = 'lab_technician'
  ) INTO is_lab_tech;

  IF NOT is_lab_tech THEN
    RETURN false; -- Avoid touching lab_requests for non-techs (prevents recursion)
  END IF;

  -- Only for lab technicians, check if they are assigned to any lab_request for this patient
  RETURN EXISTS (
    SELECT 1
    FROM public.lab_requests lr
    WHERE lr.patient_id = p_patient_id
      AND lr.assigned_technician_id = auth.uid()
  );
END;
$$;

-- Recreate the patients policy that caused recursion to use the helper function
DROP POLICY IF EXISTS "Lab technicians can view assigned patients names" ON public.patients;
CREATE POLICY "Lab technicians can view assigned patients names"
ON public.patients
FOR SELECT
USING (
  public.lab_tech_can_view_patient(id)
);
