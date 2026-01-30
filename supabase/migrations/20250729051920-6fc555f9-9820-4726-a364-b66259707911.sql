-- Update RLS policies for doctor data isolation

-- Drop existing permissive policies
DROP POLICY IF EXISTS "Doctors can view all patients" ON public.patients;
DROP POLICY IF EXISTS "Doctors can view appointments" ON public.appointments;
DROP POLICY IF EXISTS "Doctors can view medical records" ON public.medical_records;
DROP POLICY IF EXISTS "Doctors can view prescriptions" ON public.prescriptions;
DROP POLICY IF EXISTS "Doctors can view lab results" ON public.lab_results;
DROP POLICY IF EXISTS "Medical staff can view documents" ON public.medical_documents;

-- Create restrictive policies for patients (doctors can only see patients they created)
CREATE POLICY "Doctors can view their own patients" 
ON public.patients 
FOR SELECT 
USING (auth.uid() = created_by);

-- Create restrictive policies for appointments (doctors can only see appointments for their patients)
CREATE POLICY "Doctors can view their patient appointments" 
ON public.appointments 
FOR SELECT 
USING (
  auth.uid() = doctor_id OR 
  patient_id IN (
    SELECT id FROM patients WHERE created_by = auth.uid()
  )
);

-- Create restrictive policies for medical records (doctors can only see records for their patients)
CREATE POLICY "Doctors can view their patient medical records" 
ON public.medical_records 
FOR SELECT 
USING (
  auth.uid() = doctor_id OR 
  patient_id IN (
    SELECT id FROM patients WHERE created_by = auth.uid()
  )
);

-- Create restrictive policies for prescriptions (doctors can only see their own prescriptions)
CREATE POLICY "Doctors can view their own prescriptions" 
ON public.prescriptions 
FOR SELECT 
USING (auth.uid() = doctor_id);

-- Create restrictive policies for lab results (doctors can only see their own lab results)
CREATE POLICY "Doctors can view their own lab results" 
ON public.lab_results 
FOR SELECT 
USING (auth.uid() = doctor_id);

-- Create restrictive policies for medical documents (doctors can only see documents for their patients)
CREATE POLICY "Doctors can view their patient documents" 
ON public.medical_documents 
FOR SELECT 
USING (
  auth.uid() = uploaded_by OR 
  patient_id IN (
    SELECT id FROM patients WHERE created_by = auth.uid()
  )
);

-- Update appointment policies to restrict creation/updates to own patients
DROP POLICY IF EXISTS "Staff can create appointments" ON public.appointments;
DROP POLICY IF EXISTS "Staff can update appointments" ON public.appointments;

CREATE POLICY "Doctors can create appointments for their patients" 
ON public.appointments 
FOR INSERT 
WITH CHECK (
  patient_id IN (
    SELECT id FROM patients WHERE created_by = auth.uid()
  )
);

CREATE POLICY "Doctors can update appointments for their patients" 
ON public.appointments 
FOR UPDATE 
USING (
  auth.uid() = doctor_id OR 
  patient_id IN (
    SELECT id FROM patients WHERE created_by = auth.uid()
  )
);

-- Update patient policies to restrict updates to own patients
DROP POLICY IF EXISTS "Doctors can update patients" ON public.patients;

CREATE POLICY "Doctors can update their own patients" 
ON public.patients 
FOR UPDATE 
USING (auth.uid() = created_by);