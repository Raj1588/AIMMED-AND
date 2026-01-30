-- Create discharge_records table for IPD patient discharge forms
CREATE TABLE public.discharge_records (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  doctor_id UUID NOT NULL,
  
  -- Discharge details
  admission_date TIMESTAMP WITH TIME ZONE NOT NULL,
  discharge_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  discharge_type TEXT NOT NULL DEFAULT 'regular', -- regular, against_medical_advice, transfer, deceased
  
  -- Diagnosis & Treatment Summary
  admission_diagnosis TEXT,
  final_diagnosis TEXT,
  secondary_diagnoses TEXT[],
  procedures_performed TEXT[],
  treatment_summary TEXT,
  
  -- Clinical Details at Discharge
  vitals_at_discharge JSONB,
  condition_at_discharge TEXT, -- stable, improved, unchanged, critical
  
  -- Investigation Summary
  investigations_summary JSONB, -- lab tests, imaging results summary
  
  -- Discharge Medications
  discharge_medications JSONB, -- array of {name, dosage, frequency, duration, instructions}
  
  -- Follow-up Information
  follow_up_date DATE,
  follow_up_instructions TEXT,
  dietary_instructions TEXT,
  activity_restrictions TEXT,
  warning_signs TEXT, -- signs to watch for
  
  -- Billing Summary
  total_charges DECIMAL(10,2),
  total_paid DECIMAL(10,2),
  balance_due DECIMAL(10,2),
  payment_notes TEXT,
  
  -- Additional Notes
  special_instructions TEXT,
  notes TEXT,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user_preferences table for customization settings
CREATE TABLE public.user_preferences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  
  -- Specialty Template
  specialty TEXT, -- cardiology, pediatrics, orthopedics, general, etc.
  specialty_template JSONB, -- custom fields configuration for the specialty
  
  -- Theme Customization
  theme_mode TEXT DEFAULT 'light', -- light, dark, system
  primary_color TEXT, -- HSL value
  secondary_color TEXT,
  accent_color TEXT,
  background_color TEXT,
  text_color TEXT,
  
  -- Component-specific colors
  sidebar_color TEXT,
  header_color TEXT,
  card_color TEXT,
  button_color TEXT,
  tab_color TEXT,
  
  -- Layout Preferences
  sidebar_position TEXT DEFAULT 'left', -- left, right
  sidebar_collapsed BOOLEAN DEFAULT false,
  tab_sequence JSONB, -- order of tabs in dashboard
  visible_sections JSONB, -- which sections to show/hide
  
  -- Font Preferences
  font_family TEXT DEFAULT 'Inter',
  font_size TEXT DEFAULT 'medium', -- small, medium, large
  
  -- Created/Updated
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.discharge_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

-- RLS Policies for discharge_records
CREATE POLICY "Doctors can create discharge records for their patients"
ON public.discharge_records
FOR INSERT
WITH CHECK (
  auth.uid() = doctor_id AND
  patient_id IN (SELECT id FROM patients WHERE created_by = auth.uid())
);

CREATE POLICY "Doctors can view discharge records for their patients"
ON public.discharge_records
FOR SELECT
USING (
  auth.uid() = doctor_id OR
  patient_id IN (SELECT id FROM patients WHERE created_by = auth.uid())
);

CREATE POLICY "Doctors can update their own discharge records"
ON public.discharge_records
FOR UPDATE
USING (auth.uid() = doctor_id);

-- RLS Policies for user_preferences
CREATE POLICY "Users can manage their own preferences"
ON public.user_preferences
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Triggers for updated_at
CREATE TRIGGER update_discharge_records_updated_at
BEFORE UPDATE ON public.discharge_records
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_preferences_updated_at
BEFORE UPDATE ON public.user_preferences
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();