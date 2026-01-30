-- Fix RLS policies for lab_communications table to allow proper access

-- Drop existing policies
DROP POLICY IF EXISTS "Doctors can view lab communications" ON public.lab_communications;
DROP POLICY IF EXISTS "Labs can upload results" ON public.lab_communications;

-- Create comprehensive policies for lab_communications

-- Allow doctors to view all lab communications
CREATE POLICY "Doctors can view lab communications" 
ON public.lab_communications 
FOR SELECT 
USING (auth.uid() IN (
  SELECT user_id FROM profiles 
  WHERE role = ANY(ARRAY['doctor'::user_role, 'admin'::user_role])
));

-- Allow doctors to create lab requests (uploaded_by_lab = false)
CREATE POLICY "Doctors can create lab requests" 
ON public.lab_communications 
FOR INSERT 
WITH CHECK (
  auth.uid() IN (
    SELECT user_id FROM profiles 
    WHERE role = ANY(ARRAY['doctor'::user_role, 'admin'::user_role])
  ) 
  AND uploaded_by_lab = false
);

-- Allow lab technicians to view requests for their lab
CREATE POLICY "Lab technicians can view their lab requests" 
ON public.lab_communications 
FOR SELECT 
USING (
  auth.uid() IN (
    SELECT user_id FROM profiles 
    WHERE role = 'lab_technician'::user_role 
    AND lab_name = lab_communications.lab_name
  )
);

-- Allow lab technicians to upload results (uploaded_by_lab = true)
CREATE POLICY "Lab technicians can upload results" 
ON public.lab_communications 
FOR INSERT 
WITH CHECK (
  auth.uid() IN (
    SELECT user_id FROM profiles 
    WHERE role = 'lab_technician'::user_role 
    AND lab_name = lab_communications.lab_name
  ) 
  AND uploaded_by_lab = true
);

-- Allow lab technicians to update results for their lab
CREATE POLICY "Lab technicians can update lab results" 
ON public.lab_communications 
FOR UPDATE 
USING (
  auth.uid() IN (
    SELECT user_id FROM profiles 
    WHERE role = 'lab_technician'::user_role 
    AND lab_name = lab_communications.lab_name
  )
);

-- Allow doctors to update status of lab communications
CREATE POLICY "Doctors can update lab communication status" 
ON public.lab_communications 
FOR UPDATE 
USING (
  auth.uid() IN (
    SELECT user_id FROM profiles 
    WHERE role = ANY(ARRAY['doctor'::user_role, 'admin'::user_role])
  )
);