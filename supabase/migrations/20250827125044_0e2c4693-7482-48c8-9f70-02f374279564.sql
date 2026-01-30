-- Allow doctors to view lab communications for their patients by matching on patient name
CREATE POLICY "Doctors can view lab communications for their patients via name match"
ON public.lab_communications
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM public.patients p
    WHERE p.created_by = auth.uid()
      AND lower(replace(lab_communications.patient_external_id, '  ', ' ')) = 
          lower(replace(trim(p.first_name) || ' ' || trim(p.last_name), '  ', ' '))
  )
);