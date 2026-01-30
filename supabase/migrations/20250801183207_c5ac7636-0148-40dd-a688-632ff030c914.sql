-- Add lab_technician to user_role enum
ALTER TYPE user_role ADD VALUE 'lab_technician';

-- Fix RLS policy for lab_communications
DROP POLICY IF EXISTS "Labs can upload results" ON lab_communications;

-- Create proper policy for doctors to create lab requests  
CREATE POLICY "Doctors can create lab requests" 
ON lab_communications 
FOR INSERT 
WITH CHECK (
  auth.uid() IN (
    SELECT profiles.user_id 
    FROM profiles 
    WHERE profiles.role = ANY(ARRAY['doctor'::user_role, 'admin'::user_role])
  )
  AND uploaded_by_lab = false
);

-- Create policy for lab technicians to upload results
CREATE POLICY "Lab technicians can upload results" 
ON lab_communications 
FOR INSERT 
WITH CHECK (
  auth.uid() IN (
    SELECT profiles.user_id 
    FROM profiles 
    WHERE profiles.role = 'lab_technician'::user_role
  )
  AND uploaded_by_lab = true
);

-- Allow updates for lab results
CREATE POLICY "Lab technicians can update results" 
ON lab_communications 
FOR UPDATE 
USING (
  auth.uid() IN (
    SELECT profiles.user_id 
    FROM profiles 
    WHERE profiles.role = ANY(ARRAY['lab_technician'::user_role, 'admin'::user_role])
  )
);