-- Allow doctors to view lab communications for their own patients by matching on patient name
CREATE POLICY IF NOT EXISTS "Doctors can view lab communications for their patients (name match)"
ON public.lab_communications
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM public.patients p
    WHERE p.created_by = auth.uid()
      AND regexp_replace(lower(lab_communications.patient_external_id), '\\s+', ' ', 'g') =
          regexp_replace(lower(trim(p.first_name) || ' ' || trim(p.last_name)), '\\s+', ' ', 'g')
  )
);
