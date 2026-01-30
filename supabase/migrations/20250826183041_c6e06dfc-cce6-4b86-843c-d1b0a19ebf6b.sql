-- Allow lab technicians to view patient names for lab requests assigned to them
-- This policy grants SELECT on patients rows that are referenced by lab_requests
-- where the current user is the assigned lab technician.

-- Create policy for lab technicians on patients table
CREATE POLICY IF NOT EXISTS "Lab technicians can view assigned patients (names)"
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
