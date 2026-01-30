-- Add patient_type column to patients table for IPD/OPD classification
ALTER TABLE public.patients 
ADD COLUMN patient_type TEXT CHECK (patient_type IN ('IPD', 'OPD')) DEFAULT 'OPD';

-- Add admission and discharge dates for IPD patients
ALTER TABLE public.patients 
ADD COLUMN admission_date TIMESTAMP WITH TIME ZONE,
ADD COLUMN discharge_date TIMESTAMP WITH TIME ZONE,
ADD COLUMN room_number TEXT,
ADD COLUMN bed_number TEXT,
ADD COLUMN attending_doctor_id UUID,
ADD COLUMN diagnosis_at_admission TEXT,
ADD COLUMN treatment_cost DECIMAL(10,2),
ADD COLUMN payment_status TEXT CHECK (payment_status IN ('pending', 'partial', 'paid', 'insurance_pending')) DEFAULT 'pending';

-- Create lab communication table for external labs to upload results
CREATE TABLE public.lab_communications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  patient_external_id TEXT NOT NULL, -- External ID provided by doctor
  lab_name TEXT NOT NULL,
  lab_contact_email TEXT,
  lab_contact_phone TEXT,
  test_name TEXT NOT NULL,
  test_date DATE NOT NULL,
  results JSONB NOT NULL,
  reference_ranges JSONB,
  abnormal_flags TEXT[],
  notes TEXT,
  uploaded_by_lab BOOLEAN DEFAULT true,
  status TEXT CHECK (status IN ('pending', 'uploaded', 'reviewed')) DEFAULT 'uploaded',
  file_attachments TEXT[] -- Array of file paths for lab reports
);

-- Enable RLS on lab_communications
ALTER TABLE public.lab_communications ENABLE ROW LEVEL SECURITY;

-- Create policy for labs to insert their results (public access for lab uploads)
CREATE POLICY "Labs can upload results"
ON public.lab_communications
FOR INSERT
WITH CHECK (uploaded_by_lab = true);

-- Create policy for doctors to view lab communications
CREATE POLICY "Doctors can view lab communications"
ON public.lab_communications
FOR SELECT
USING (auth.uid() IN (
  SELECT profiles.user_id 
  FROM profiles 
  WHERE profiles.role = ANY(ARRAY['doctor'::user_role, 'admin'::user_role])
));

-- Create trigger for updating timestamps
CREATE TRIGGER update_lab_communications_updated_at
BEFORE UPDATE ON public.lab_communications
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();