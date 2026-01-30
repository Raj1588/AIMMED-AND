-- Create enum types for the system
CREATE TYPE public.appointment_status AS ENUM ('scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show');
CREATE TYPE public.prescription_status AS ENUM ('active', 'completed', 'discontinued', 'expired');
CREATE TYPE public.user_role AS ENUM ('doctor', 'nurse', 'admin', 'receptionist');
CREATE TYPE public.document_type AS ENUM ('lab_result', 'prescription', 'medical_image', 'report', 'consent_form', 'insurance');

-- Update profiles table for doctor/staff information
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role public.user_role DEFAULT 'doctor';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS license_number TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS specialization TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- Create patients table
CREATE TABLE public.patients (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  created_by UUID REFERENCES public.profiles(user_id) NOT NULL,
  
  -- Personal Information
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  date_of_birth DATE,
  gender TEXT,
  phone TEXT,
  email TEXT,
  address JSONB, -- {street, city, state, zip, country}
  
  -- Emergency Contact
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  emergency_contact_relationship TEXT,
  
  -- Medical Information
  blood_type TEXT,
  allergies TEXT[],
  medical_conditions TEXT[],
  medications TEXT[],
  
  -- Insurance Information
  insurance_provider TEXT,
  insurance_policy_number TEXT,
  
  -- System fields
  is_active BOOLEAN DEFAULT true,
  notes TEXT
);

-- Create medical_records table for EHR
CREATE TABLE public.medical_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  
  patient_id UUID REFERENCES public.patients(id) ON DELETE CASCADE NOT NULL,
  doctor_id UUID REFERENCES public.profiles(user_id) NOT NULL,
  
  visit_date TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  chief_complaint TEXT,
  diagnosis TEXT,
  treatment_plan TEXT,
  notes TEXT,
  vital_signs JSONB, -- {temperature, blood_pressure, heart_rate, weight, height}
  
  -- Follow-up information
  follow_up_required BOOLEAN DEFAULT false,
  follow_up_date DATE,
  follow_up_notes TEXT
);

-- Create appointments table
CREATE TABLE public.appointments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  
  patient_id UUID REFERENCES public.patients(id) ON DELETE CASCADE NOT NULL,
  doctor_id UUID REFERENCES public.profiles(user_id) NOT NULL,
  
  appointment_date TIMESTAMP WITH TIME ZONE NOT NULL,
  duration_minutes INTEGER DEFAULT 30,
  status public.appointment_status DEFAULT 'scheduled',
  
  reason_for_visit TEXT,
  notes TEXT,
  
  -- Reminder settings
  reminder_sent BOOLEAN DEFAULT false,
  reminder_sent_at TIMESTAMP WITH TIME ZONE,
  
  -- Cancellation information
  cancelled_at TIMESTAMP WITH TIME ZONE,
  cancellation_reason TEXT
);

-- Create prescriptions table
CREATE TABLE public.prescriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  
  patient_id UUID REFERENCES public.patients(id) ON DELETE CASCADE NOT NULL,
  doctor_id UUID REFERENCES public.profiles(user_id) NOT NULL,
  medical_record_id UUID REFERENCES public.medical_records(id),
  
  medication_name TEXT NOT NULL,
  dosage TEXT NOT NULL,
  frequency TEXT NOT NULL,
  duration TEXT,
  quantity INTEGER,
  refills INTEGER DEFAULT 0,
  
  instructions TEXT,
  status public.prescription_status DEFAULT 'active',
  
  -- Dates
  prescribed_date DATE DEFAULT CURRENT_DATE,
  start_date DATE DEFAULT CURRENT_DATE,
  end_date DATE,
  
  -- Drug interaction warnings
  interaction_warnings TEXT[],
  contraindications TEXT[]
);

-- Create medical_documents table for file storage
CREATE TABLE public.medical_documents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  
  patient_id UUID REFERENCES public.patients(id) ON DELETE CASCADE NOT NULL,
  uploaded_by UUID REFERENCES public.profiles(user_id) NOT NULL,
  medical_record_id UUID REFERENCES public.medical_records(id),
  
  document_type public.document_type NOT NULL,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size INTEGER,
  mime_type TEXT,
  
  title TEXT,
  description TEXT,
  tags TEXT[]
);

-- Create doctor_schedules table for availability
CREATE TABLE public.doctor_schedules (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  
  doctor_id UUID REFERENCES public.profiles(user_id) NOT NULL,
  
  day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6), -- 0 = Sunday
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  
  is_active BOOLEAN DEFAULT true,
  
  UNIQUE(doctor_id, day_of_week, start_time, end_time)
);

-- Create doctor_leave table for managing doctor availability
CREATE TABLE public.doctor_leave (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  
  doctor_id UUID REFERENCES public.profiles(user_id) NOT NULL,
  
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason TEXT,
  
  is_recurring BOOLEAN DEFAULT false,
  recurrence_pattern TEXT -- For future use with recurring leave
);

-- Create lab_results table for external lab integration
CREATE TABLE public.lab_results (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  
  patient_id UUID REFERENCES public.patients(id) ON DELETE CASCADE NOT NULL,
  doctor_id UUID REFERENCES public.profiles(user_id) NOT NULL,
  medical_record_id UUID REFERENCES public.medical_records(id),
  
  test_name TEXT NOT NULL,
  test_date DATE NOT NULL,
  results JSONB NOT NULL, -- Flexible structure for different lab result formats
  reference_ranges JSONB,
  abnormal_flags TEXT[],
  
  lab_name TEXT,
  external_lab_id TEXT,
  
  status TEXT DEFAULT 'completed',
  notes TEXT
);

-- Enable Row Level Security on all tables
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_leave ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lab_results ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for patients table
CREATE POLICY "Doctors can view all patients" ON public.patients FOR SELECT USING (auth.uid() IN (SELECT user_id FROM public.profiles WHERE role IN ('doctor', 'nurse', 'admin')));
CREATE POLICY "Doctors can create patients" ON public.patients FOR INSERT WITH CHECK (auth.uid() IN (SELECT user_id FROM public.profiles WHERE role IN ('doctor', 'nurse', 'admin')));
CREATE POLICY "Doctors can update patients" ON public.patients FOR UPDATE USING (auth.uid() IN (SELECT user_id FROM public.profiles WHERE role IN ('doctor', 'nurse', 'admin')));

-- Create RLS policies for medical_records table
CREATE POLICY "Doctors can view medical records" ON public.medical_records FOR SELECT USING (auth.uid() IN (SELECT user_id FROM public.profiles WHERE role IN ('doctor', 'nurse', 'admin')));
CREATE POLICY "Doctors can create medical records" ON public.medical_records FOR INSERT WITH CHECK (auth.uid() = doctor_id AND auth.uid() IN (SELECT user_id FROM public.profiles WHERE role = 'doctor'));
CREATE POLICY "Doctors can update their medical records" ON public.medical_records FOR UPDATE USING (auth.uid() = doctor_id);

-- Create RLS policies for appointments table
CREATE POLICY "Doctors can view appointments" ON public.appointments FOR SELECT USING (auth.uid() IN (SELECT user_id FROM public.profiles WHERE role IN ('doctor', 'nurse', 'admin', 'receptionist')));
CREATE POLICY "Staff can create appointments" ON public.appointments FOR INSERT WITH CHECK (auth.uid() IN (SELECT user_id FROM public.profiles WHERE role IN ('doctor', 'nurse', 'admin', 'receptionist')));
CREATE POLICY "Staff can update appointments" ON public.appointments FOR UPDATE USING (auth.uid() IN (SELECT user_id FROM public.profiles WHERE role IN ('doctor', 'nurse', 'admin', 'receptionist')));

-- Create RLS policies for prescriptions table
CREATE POLICY "Doctors can view prescriptions" ON public.prescriptions FOR SELECT USING (auth.uid() IN (SELECT user_id FROM public.profiles WHERE role IN ('doctor', 'nurse', 'admin')));
CREATE POLICY "Doctors can create prescriptions" ON public.prescriptions FOR INSERT WITH CHECK (auth.uid() = doctor_id AND auth.uid() IN (SELECT user_id FROM public.profiles WHERE role = 'doctor'));
CREATE POLICY "Doctors can update their prescriptions" ON public.prescriptions FOR UPDATE USING (auth.uid() = doctor_id);

-- Create RLS policies for medical_documents table
CREATE POLICY "Medical staff can view documents" ON public.medical_documents FOR SELECT USING (auth.uid() IN (SELECT user_id FROM public.profiles WHERE role IN ('doctor', 'nurse', 'admin')));
CREATE POLICY "Medical staff can upload documents" ON public.medical_documents FOR INSERT WITH CHECK (auth.uid() = uploaded_by AND auth.uid() IN (SELECT user_id FROM public.profiles WHERE role IN ('doctor', 'nurse', 'admin')));

-- Create RLS policies for doctor_schedules table
CREATE POLICY "Doctors can view all schedules" ON public.doctor_schedules FOR SELECT USING (auth.uid() IN (SELECT user_id FROM public.profiles WHERE role IN ('doctor', 'nurse', 'admin', 'receptionist')));
CREATE POLICY "Doctors can manage their schedule" ON public.doctor_schedules FOR ALL USING (auth.uid() = doctor_id OR auth.uid() IN (SELECT user_id FROM public.profiles WHERE role = 'admin'));

-- Create RLS policies for doctor_leave table
CREATE POLICY "Doctors can view leave records" ON public.doctor_leave FOR SELECT USING (auth.uid() IN (SELECT user_id FROM public.profiles WHERE role IN ('doctor', 'admin')));
CREATE POLICY "Doctors can manage their leave" ON public.doctor_leave FOR ALL USING (auth.uid() = doctor_id OR auth.uid() IN (SELECT user_id FROM public.profiles WHERE role = 'admin'));

-- Create RLS policies for lab_results table
CREATE POLICY "Doctors can view lab results" ON public.lab_results FOR SELECT USING (auth.uid() IN (SELECT user_id FROM public.profiles WHERE role IN ('doctor', 'nurse', 'admin')));
CREATE POLICY "Doctors can create lab results" ON public.lab_results FOR INSERT WITH CHECK (auth.uid() = doctor_id AND auth.uid() IN (SELECT user_id FROM public.profiles WHERE role = 'doctor'));

-- Create updated_at triggers for all tables
CREATE TRIGGER update_patients_updated_at BEFORE UPDATE ON public.patients FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_medical_records_updated_at BEFORE UPDATE ON public.medical_records FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON public.appointments FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_prescriptions_updated_at BEFORE UPDATE ON public.prescriptions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_medical_documents_updated_at BEFORE UPDATE ON public.medical_documents FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_doctor_schedules_updated_at BEFORE UPDATE ON public.doctor_schedules FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_lab_results_updated_at BEFORE UPDATE ON public.lab_results FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage bucket for medical documents
INSERT INTO storage.buckets (id, name, public) VALUES ('medical-documents', 'medical-documents', false);

-- Create storage policies for medical documents
CREATE POLICY "Medical staff can view documents" ON storage.objects FOR SELECT USING (
  bucket_id = 'medical-documents' AND 
  auth.uid() IN (SELECT user_id FROM public.profiles WHERE role IN ('doctor', 'nurse', 'admin'))
);

CREATE POLICY "Medical staff can upload documents" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'medical-documents' AND 
  auth.uid() IN (SELECT user_id FROM public.profiles WHERE role IN ('doctor', 'nurse', 'admin'))
);

CREATE POLICY "Medical staff can update documents" ON storage.objects FOR UPDATE USING (
  bucket_id = 'medical-documents' AND 
  auth.uid() IN (SELECT user_id FROM public.profiles WHERE role IN ('doctor', 'nurse', 'admin'))
);

CREATE POLICY "Medical staff can delete documents" ON storage.objects FOR DELETE USING (
  bucket_id = 'medical-documents' AND 
  auth.uid() IN (SELECT user_id FROM public.profiles WHERE role IN ('doctor', 'nurse', 'admin'))
);

-- Create indexes for better performance
CREATE INDEX idx_patients_created_by ON public.patients(created_by);
CREATE INDEX idx_patients_name ON public.patients(first_name, last_name);
CREATE INDEX idx_medical_records_patient ON public.medical_records(patient_id);
CREATE INDEX idx_medical_records_doctor ON public.medical_records(doctor_id);
CREATE INDEX idx_appointments_patient ON public.appointments(patient_id);
CREATE INDEX idx_appointments_doctor ON public.appointments(doctor_id);
CREATE INDEX idx_appointments_date ON public.appointments(appointment_date);
CREATE INDEX idx_prescriptions_patient ON public.prescriptions(patient_id);
CREATE INDEX idx_prescriptions_doctor ON public.prescriptions(doctor_id);
CREATE INDEX idx_medical_documents_patient ON public.medical_documents(patient_id);
CREATE INDEX idx_doctor_schedules_doctor ON public.doctor_schedules(doctor_id);
CREATE INDEX idx_lab_results_patient ON public.lab_results(patient_id);