-- First add lab_technician to user_role enum
ALTER TYPE user_role ADD VALUE 'lab_technician';

-- Create lab_requests table to replace lab_communications
CREATE TABLE public.lab_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  patient_id UUID NOT NULL,
  doctor_id UUID NOT NULL,
  test_name TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'urgent', 'stat')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
  lab_name TEXT NOT NULL,
  notes TEXT,
  result_file_path TEXT,
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS
ALTER TABLE public.lab_requests ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Doctors can create lab requests"
ON public.lab_requests
FOR INSERT
WITH CHECK (
  auth.uid() = doctor_id AND 
  auth.uid() IN (
    SELECT user_id FROM profiles 
    WHERE role = 'doctor'
  )
);

CREATE POLICY "Doctors can view their lab requests"
ON public.lab_requests
FOR SELECT
USING (
  auth.uid() = doctor_id OR
  auth.uid() IN (
    SELECT user_id FROM profiles 
    WHERE role IN ('doctor', 'admin', 'lab_technician')
  )
);

CREATE POLICY "Lab technicians can update lab requests"
ON public.lab_requests
FOR UPDATE
USING (
  auth.uid() IN (
    SELECT user_id FROM profiles 
    WHERE role IN ('lab_technician', 'admin')
  )
);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_lab_requests_updated_at
BEFORE UPDATE ON public.lab_requests
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();