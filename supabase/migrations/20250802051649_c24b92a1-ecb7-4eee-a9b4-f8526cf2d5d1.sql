-- Update lab_communications status column to allow 'pending' status
-- for doctor-created lab requests
ALTER TABLE public.lab_communications 
ALTER COLUMN status SET DEFAULT 'pending';

-- Add a check constraint to ensure valid status values
ALTER TABLE public.lab_communications 
DROP CONSTRAINT IF EXISTS lab_communications_status_check;

ALTER TABLE public.lab_communications 
ADD CONSTRAINT lab_communications_status_check 
CHECK (status IN ('pending', 'uploaded', 'reviewed', 'completed'));