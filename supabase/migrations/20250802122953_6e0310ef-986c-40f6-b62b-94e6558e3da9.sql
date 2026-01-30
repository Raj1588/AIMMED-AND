-- Fix the lab communications RLS policies to allow lab technicians to update existing records

-- Drop the existing restrictive update policy for lab technicians
DROP POLICY IF EXISTS "Lab technicians can update lab results" ON lab_communications;

-- Create a new policy that allows lab technicians to update records for their lab
CREATE POLICY "Lab technicians can update their lab records"
ON lab_communications
FOR UPDATE
TO public
USING (
  auth.uid() IN (
    SELECT profiles.user_id 
    FROM profiles 
    WHERE profiles.role = 'lab_technician'::user_role 
    AND profiles.lab_name = lab_communications.lab_name
  )
);