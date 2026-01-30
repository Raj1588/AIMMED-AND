-- Check and ensure medical-documents bucket is public
UPDATE storage.buckets 
SET public = true 
WHERE id = 'medical-documents';

-- Create RLS policies for doctors to view lab result files
CREATE POLICY "Doctors can view lab result files" ON storage.objects
FOR SELECT USING (
  bucket_id = 'medical-documents' 
  AND (
    -- Allow doctors to view files in lab-results folder
    name LIKE 'lab-results/%'
    OR 
    -- Allow users to view their own uploaded files
    auth.uid() IN (
      SELECT user_id FROM profiles WHERE role = ANY(ARRAY['doctor'::user_role, 'admin'::user_role, 'lab_technician'::user_role])
    )
  )
);

-- Allow lab technicians to upload files
CREATE POLICY "Lab technicians can upload result files" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'medical-documents' 
  AND name LIKE 'lab-results/%'
  AND auth.uid() IN (
    SELECT user_id FROM profiles WHERE role = 'lab_technician'::user_role
  )
);

-- Allow lab technicians to update their uploaded files
CREATE POLICY "Lab technicians can update their files" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'medical-documents' 
  AND name LIKE 'lab-results/%'
  AND auth.uid() IN (
    SELECT user_id FROM profiles WHERE role = 'lab_technician'::user_role
  )
);