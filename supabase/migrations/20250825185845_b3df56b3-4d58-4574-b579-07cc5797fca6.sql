-- Add assigned_technician_id column to lab_requests table
ALTER TABLE public.lab_requests 
ADD COLUMN assigned_technician_id uuid REFERENCES auth.users(id);

-- Create index for better performance
CREATE INDEX idx_lab_requests_assigned_technician ON public.lab_requests(assigned_technician_id);

-- Drop existing lab technician policies on lab_requests
DROP POLICY IF EXISTS "Lab technicians can view assigned requests" ON public.lab_requests;
DROP POLICY IF EXISTS "Lab technicians can update assigned requests" ON public.lab_requests;

-- Create new RLS policies for lab technicians based on individual assignment
CREATE POLICY "Lab technicians can view their assigned requests" 
ON public.lab_requests 
FOR SELECT 
USING (
  auth.uid() = assigned_technician_id AND
  EXISTS (
    SELECT 1 
    FROM profiles 
    WHERE profiles.user_id = auth.uid() 
    AND profiles.role = 'lab_technician'
  )
);

CREATE POLICY "Lab technicians can update their assigned requests" 
ON public.lab_requests 
FOR UPDATE 
USING (
  auth.uid() = assigned_technician_id AND
  EXISTS (
    SELECT 1 
    FROM profiles 
    WHERE profiles.user_id = auth.uid() 
    AND profiles.role = 'lab_technician'
  )
);

-- Add similar policies for lab_communications table
-- Add assigned_technician_id column to lab_communications table
ALTER TABLE public.lab_communications 
ADD COLUMN assigned_technician_id uuid REFERENCES auth.users(id);

-- Create index for better performance
CREATE INDEX idx_lab_communications_assigned_technician ON public.lab_communications(assigned_technician_id);

-- Drop existing lab technician policies on lab_communications
DROP POLICY IF EXISTS "Lab technicians can view their lab requests" ON public.lab_communications;
DROP POLICY IF EXISTS "Lab technicians can update their lab records" ON public.lab_communications;
DROP POLICY IF EXISTS "Lab technicians can upload results" ON public.lab_communications;

-- Create new RLS policies for lab_communications based on individual assignment
CREATE POLICY "Lab technicians can view their assigned communications" 
ON public.lab_communications 
FOR SELECT 
USING (
  auth.uid() = assigned_technician_id AND
  EXISTS (
    SELECT 1 
    FROM profiles 
    WHERE profiles.user_id = auth.uid() 
    AND profiles.role = 'lab_technician'
  )
);

CREATE POLICY "Lab technicians can update their assigned communications" 
ON public.lab_communications 
FOR UPDATE 
USING (
  auth.uid() = assigned_technician_id AND
  EXISTS (
    SELECT 1 
    FROM profiles 
    WHERE profiles.user_id = auth.uid() 
    AND profiles.role = 'lab_technician'
  )
);

CREATE POLICY "Lab technicians can upload results for assigned communications" 
ON public.lab_communications 
FOR INSERT 
WITH CHECK (
  auth.uid() = assigned_technician_id AND
  uploaded_by_lab = true AND
  EXISTS (
    SELECT 1 
    FROM profiles 
    WHERE profiles.user_id = auth.uid() 
    AND profiles.role = 'lab_technician'
  )
);

-- Create a function to help doctors assign lab requests to specific technicians
CREATE OR REPLACE FUNCTION public.get_available_lab_technicians(lab_name_param text)
RETURNS TABLE(
  technician_id uuid,
  full_name text,
  lab_name text
)
LANGUAGE SQL
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    p.user_id as technician_id,
    p.full_name,
    p.lab_name
  FROM profiles p
  WHERE p.role = 'lab_technician' 
    AND p.lab_name = lab_name_param
    AND p.is_active = true;
$$;