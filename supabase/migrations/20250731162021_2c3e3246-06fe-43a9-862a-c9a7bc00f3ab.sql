-- First, let's add lab_technician to the enum if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role' AND typarray != 0) THEN
        CREATE TYPE user_role AS ENUM ('admin', 'doctor', 'nurse', 'receptionist');
    END IF;
    
    -- Add lab_technician if it doesn't exist
    BEGIN
        ALTER TYPE user_role ADD VALUE 'lab_technician';
    EXCEPTION
        WHEN duplicate_object THEN NULL;
    END;
END $$;

-- Create unified lab_requests table
CREATE TABLE IF NOT EXISTS public.lab_requests (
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
  completed_at TIMESTAMP WITH TIME ZONE,
  patient_display_name TEXT, -- Only name for lab visibility
  patient_display_id TEXT    -- Only ID for lab visibility
);

-- Enable RLS
ALTER TABLE public.lab_requests ENABLE ROW LEVEL SECURITY;

-- Create policies for doctors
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
    WHERE role IN ('doctor', 'admin')
  )
);

-- Policy for lab technicians (limited access)
CREATE POLICY "Lab technicians can view and update requests"
ON public.lab_requests
FOR ALL
USING (
  auth.uid() IN (
    SELECT user_id FROM profiles 
    WHERE role = 'lab_technician'
  )
);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_lab_requests_updated_at
BEFORE UPDATE ON public.lab_requests
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'error')),
  read BOOLEAN NOT NULL DEFAULT false,
  related_id UUID, -- Can reference lab_requests, patients, etc.
  related_type TEXT -- 'lab_request', 'patient', etc.
);

-- Enable RLS for notifications
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own notifications"
ON public.notifications
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "System can create notifications"
ON public.notifications
FOR INSERT
WITH CHECK (true); -- Will be controlled by functions

-- Update notifications as read
CREATE POLICY "Users can update their own notifications"
ON public.notifications
FOR UPDATE
USING (auth.uid() = user_id);