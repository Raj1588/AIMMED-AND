-- Ensure RLS is enabled
ALTER TABLE public.lab_communications ENABLE ROW LEVEL SECURITY;

-- Drop restrictive SELECT policies that block access
DROP POLICY IF EXISTS "Admins can view all lab communications" ON public.lab_communications;
DROP POLICY IF EXISTS "Doctors can view own lab communications" ON public.lab_communications;
DROP POLICY IF EXISTS "Lab technicians can view their assigned communications" ON public.lab_communications;

-- Recreate permissive SELECT policies
CREATE POLICY "Admins can view all lab communications (permissive)"
ON public.lab_communications
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles pr
    WHERE pr.user_id = auth.uid() AND pr.role = 'admin'
  )
);

CREATE POLICY "Doctors can view their requested lab communications"
ON public.lab_communications
FOR SELECT
USING (requested_by = auth.uid());

CREATE POLICY "Doctors can view lab communications for their patients via name match (permissive)"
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

CREATE POLICY "Lab technicians can view their assigned communications (permissive)"
ON public.lab_communications
FOR SELECT
USING (
  auth.uid() = assigned_technician_id AND EXISTS (
    SELECT 1 FROM public.profiles pr
    WHERE pr.user_id = auth.uid() AND pr.role = 'lab_technician'
  )
);