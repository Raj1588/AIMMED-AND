-- Update RLS policies to enforce is_active check across all tables

-- Update profiles table policy to only allow active users to view their own profile
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Active users can view their own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id AND is_active = true);

-- Update patients table policies to only allow active users
DROP POLICY IF EXISTS "Doctors can view their own patients" ON public.patients;
CREATE POLICY "Active doctors can view their own patients"
ON public.patients
FOR SELECT
TO authenticated
USING (
  auth.uid() = created_by 
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = auth.uid() AND is_active = true
  )
);

DROP POLICY IF EXISTS "Doctors can create patients" ON public.patients;
CREATE POLICY "Active doctors can create patients"
ON public.patients
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() IN (
    SELECT user_id FROM public.profiles 
    WHERE role IN ('doctor', 'nurse', 'admin') AND is_active = true
  )
);

DROP POLICY IF EXISTS "Doctors can update their own patients" ON public.patients;
CREATE POLICY "Active doctors can update their own patients"
ON public.patients
FOR UPDATE
TO authenticated
USING (
  auth.uid() = created_by
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = auth.uid() AND is_active = true
  )
);

-- Update appointments table policies
DROP POLICY IF EXISTS "Doctors can view their patient appointments" ON public.appointments;
CREATE POLICY "Active doctors can view their patient appointments"
ON public.appointments
FOR SELECT
TO authenticated
USING (
  (auth.uid() = doctor_id OR patient_id IN (
    SELECT id FROM patients WHERE created_by = auth.uid()
  ))
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = auth.uid() AND is_active = true
  )
);

DROP POLICY IF EXISTS "Doctors can create appointments for their patients" ON public.appointments;
CREATE POLICY "Active doctors can create appointments for their patients"
ON public.appointments
FOR INSERT
TO authenticated
WITH CHECK (
  patient_id IN (SELECT id FROM patients WHERE created_by = auth.uid())
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = auth.uid() AND is_active = true
  )
);

DROP POLICY IF EXISTS "Doctors can update appointments for their patients" ON public.appointments;
CREATE POLICY "Active doctors can update appointments for their patients"
ON public.appointments
FOR UPDATE
TO authenticated
USING (
  (auth.uid() = doctor_id OR patient_id IN (
    SELECT id FROM patients WHERE created_by = auth.uid()
  ))
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = auth.uid() AND is_active = true
  )
);

-- Update medical_records table policies
DROP POLICY IF EXISTS "Doctors can view their patient medical records" ON public.medical_records;
CREATE POLICY "Active doctors can view their patient medical records"
ON public.medical_records
FOR SELECT
TO authenticated
USING (
  (auth.uid() = doctor_id OR patient_id IN (
    SELECT id FROM patients WHERE created_by = auth.uid()
  ))
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = auth.uid() AND is_active = true
  )
);

DROP POLICY IF EXISTS "Doctors can create medical records" ON public.medical_records;
CREATE POLICY "Active doctors can create medical records"
ON public.medical_records
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = doctor_id 
  AND auth.uid() IN (
    SELECT user_id FROM public.profiles 
    WHERE role = 'doctor' AND is_active = true
  )
);

DROP POLICY IF EXISTS "Doctors can update their medical records" ON public.medical_records;
CREATE POLICY "Active doctors can update their medical records"
ON public.medical_records
FOR UPDATE
TO authenticated
USING (
  auth.uid() = doctor_id
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = auth.uid() AND is_active = true
  )
);

-- Update prescriptions table policies
DROP POLICY IF EXISTS "Doctors can view their own prescriptions" ON public.prescriptions;
CREATE POLICY "Active doctors can view their own prescriptions"
ON public.prescriptions
FOR SELECT
TO authenticated
USING (
  auth.uid() = doctor_id
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = auth.uid() AND is_active = true
  )
);

DROP POLICY IF EXISTS "Doctors can create prescriptions" ON public.prescriptions;
CREATE POLICY "Active doctors can create prescriptions"
ON public.prescriptions
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = doctor_id 
  AND auth.uid() IN (
    SELECT user_id FROM public.profiles 
    WHERE role = 'doctor' AND is_active = true
  )
);

DROP POLICY IF EXISTS "Doctors can update their prescriptions" ON public.prescriptions;
CREATE POLICY "Active doctors can update their prescriptions"
ON public.prescriptions
FOR UPDATE
TO authenticated
USING (
  auth.uid() = doctor_id
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = auth.uid() AND is_active = true
  )
);

-- Update subscriptions table policies  
DROP POLICY IF EXISTS "select_own_subscription" ON public.subscriptions;
CREATE POLICY "Active users can select own subscription"
ON public.subscriptions
FOR SELECT
TO authenticated
USING (
  (user_id = auth.uid() OR email = auth.email())
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = auth.uid() AND is_active = true
  )
);

DROP POLICY IF EXISTS "update_subscription" ON public.subscriptions;
CREATE POLICY "Active users can update subscription"
ON public.subscriptions
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = auth.uid() AND is_active = true
  )
);

DROP POLICY IF EXISTS "insert_subscription" ON public.subscriptions;
CREATE POLICY "Active users can insert subscription"
ON public.subscriptions
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = auth.uid() AND is_active = true
  )
);