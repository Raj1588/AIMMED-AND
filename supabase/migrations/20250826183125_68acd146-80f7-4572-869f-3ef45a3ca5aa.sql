-- Drop the existing conflicting policy if it exists and create new policy for lab technicians
-- to view patient names for their assigned lab requests

-- First check and drop any existing similar policies
DROP POLICY IF EXISTS "Lab technicians can view assigned patients (names)" ON public.patients;

-- Create new policy for lab technicians to view patient data for assigned lab requests
CREATE POLICY "Lab technicians can view assigned patients names"
ON public.patients
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM public.lab_requests lr
    WHERE lr.patient_id = patients.id
      AND lr.assigned_technician_id = auth.uid()
  )
  AND EXISTS (
    SELECT 1 FROM public.profiles pr
    WHERE pr.user_id = auth.uid() AND pr.role = 'lab_technician'
  )
);