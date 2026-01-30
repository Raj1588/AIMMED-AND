-- Add foreign key constraints for better data integrity and join performance

-- Add foreign key from appointments to patients
ALTER TABLE public.appointments
ADD CONSTRAINT fk_appointments_patient_id
FOREIGN KEY (patient_id) REFERENCES public.patients(id)
ON DELETE CASCADE;

-- Add foreign key from appointments to profiles (doctor)
ALTER TABLE public.appointments
ADD CONSTRAINT fk_appointments_doctor_id  
FOREIGN KEY (doctor_id) REFERENCES public.profiles(user_id)
ON DELETE CASCADE;

-- Add foreign key from medical_records to patients
ALTER TABLE public.medical_records
ADD CONSTRAINT fk_medical_records_patient_id
FOREIGN KEY (patient_id) REFERENCES public.patients(id)
ON DELETE CASCADE;

-- Add foreign key from medical_records to profiles (doctor)
ALTER TABLE public.medical_records
ADD CONSTRAINT fk_medical_records_doctor_id
FOREIGN KEY (doctor_id) REFERENCES public.profiles(user_id)
ON DELETE CASCADE;

-- Add foreign key from patients to profiles (created_by)
ALTER TABLE public.patients
ADD CONSTRAINT fk_patients_created_by
FOREIGN KEY (created_by) REFERENCES public.profiles(user_id)
ON DELETE SET NULL;

-- Add foreign key from prescriptions to patients
ALTER TABLE public.prescriptions
ADD CONSTRAINT fk_prescriptions_patient_id
FOREIGN KEY (patient_id) REFERENCES public.patients(id)
ON DELETE CASCADE;

-- Add foreign key from prescriptions to profiles (doctor)
ALTER TABLE public.prescriptions
ADD CONSTRAINT fk_prescriptions_doctor_id
FOREIGN KEY (doctor_id) REFERENCES public.profiles(user_id)
ON DELETE CASCADE;

-- Add foreign key from prescriptions to medical_records
ALTER TABLE public.prescriptions
ADD CONSTRAINT fk_prescriptions_medical_record_id
FOREIGN KEY (medical_record_id) REFERENCES public.medical_records(id)
ON DELETE SET NULL;

-- Add foreign key from lab_results to patients
ALTER TABLE public.lab_results
ADD CONSTRAINT fk_lab_results_patient_id
FOREIGN KEY (patient_id) REFERENCES public.patients(id)
ON DELETE CASCADE;

-- Add foreign key from lab_results to profiles (doctor)
ALTER TABLE public.lab_results
ADD CONSTRAINT fk_lab_results_doctor_id
FOREIGN KEY (doctor_id) REFERENCES public.profiles(user_id)
ON DELETE CASCADE;

-- Add foreign key from lab_results to medical_records
ALTER TABLE public.lab_results
ADD CONSTRAINT fk_lab_results_medical_record_id
FOREIGN KEY (medical_record_id) REFERENCES public.medical_records(id)
ON DELETE SET NULL;

-- Add foreign key from medical_documents to patients
ALTER TABLE public.medical_documents
ADD CONSTRAINT fk_medical_documents_patient_id
FOREIGN KEY (patient_id) REFERENCES public.patients(id)
ON DELETE CASCADE;

-- Add foreign key from medical_documents to profiles (uploaded_by)
ALTER TABLE public.medical_documents
ADD CONSTRAINT fk_medical_documents_uploaded_by
FOREIGN KEY (uploaded_by) REFERENCES public.profiles(user_id)
ON DELETE CASCADE;

-- Add foreign key from medical_documents to medical_records
ALTER TABLE public.medical_documents
ADD CONSTRAINT fk_medical_documents_medical_record_id
FOREIGN KEY (medical_record_id) REFERENCES public.medical_records(id)
ON DELETE SET NULL;

-- Add foreign key from doctor_schedules to profiles (doctor)
ALTER TABLE public.doctor_schedules
ADD CONSTRAINT fk_doctor_schedules_doctor_id
FOREIGN KEY (doctor_id) REFERENCES public.profiles(user_id)
ON DELETE CASCADE;

-- Add foreign key from doctor_leave to profiles (doctor)
ALTER TABLE public.doctor_leave
ADD CONSTRAINT fk_doctor_leave_doctor_id
FOREIGN KEY (doctor_id) REFERENCES public.profiles(user_id)
ON DELETE CASCADE;

-- Create indexes for better query performance on frequently joined columns
CREATE INDEX IF NOT EXISTS idx_appointments_patient_id ON public.appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor_id ON public.appointments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON public.appointments(appointment_date);
CREATE INDEX IF NOT EXISTS idx_medical_records_patient_id ON public.medical_records(patient_id);
CREATE INDEX IF NOT EXISTS idx_medical_records_doctor_id ON public.medical_records(doctor_id);
CREATE INDEX IF NOT EXISTS idx_medical_records_visit_date ON public.medical_records(visit_date);
CREATE INDEX IF NOT EXISTS idx_prescriptions_patient_id ON public.prescriptions(patient_id);
CREATE INDEX IF NOT EXISTS idx_prescriptions_doctor_id ON public.prescriptions(doctor_id);
CREATE INDEX IF NOT EXISTS idx_lab_results_patient_id ON public.lab_results(patient_id);
CREATE INDEX IF NOT EXISTS idx_patients_created_by ON public.patients(created_by);