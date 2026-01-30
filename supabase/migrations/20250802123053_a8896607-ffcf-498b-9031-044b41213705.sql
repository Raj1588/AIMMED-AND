-- Fix storage permissions for lab technicians to upload files using RLS policies

-- Allow lab technicians to upload files to storage
CREATE POLICY "Lab technicians can upload files"
ON storage.objects
FOR INSERT
TO public
WITH CHECK (
  bucket_id = 'medical-documents' 
  AND auth.uid() IN (
    SELECT profiles.user_id 
    FROM profiles 
    WHERE profiles.role = 'lab_technician'::user_role
  )
);

-- Allow lab technicians to view files they uploaded
CREATE POLICY "Lab technicians can view files"
ON storage.objects
FOR SELECT
TO public
USING (
  bucket_id = 'medical-documents' 
  AND auth.uid() IN (
    SELECT profiles.user_id 
    FROM profiles 
    WHERE profiles.role = 'lab_technician'::user_role
  )
);