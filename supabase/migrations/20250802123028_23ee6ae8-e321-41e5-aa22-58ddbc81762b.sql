-- Fix storage permissions for lab technicians to upload files
-- This will allow lab technicians to upload lab result files to the medical-documents bucket

-- Create storage policy for lab technicians to upload files
INSERT INTO storage.buckets (id, name, public, allowed_mime_types, file_size_limit)
VALUES ('lab-results', 'lab-results', true, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'], 10485760)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  allowed_mime_types = EXCLUDED.allowed_mime_types,
  file_size_limit = EXCLUDED.file_size_limit;

-- Allow lab technicians to upload to medical-documents bucket
INSERT INTO storage.policies (name, bucket_id, operation, definition)
VALUES ('Lab technicians can upload results', 'medical-documents', 'INSERT', 'auth.uid() IN (
  SELECT profiles.user_id 
  FROM profiles 
  WHERE profiles.role = ''lab_technician''::user_role
)')
ON CONFLICT (name, bucket_id) DO UPDATE SET
  definition = EXCLUDED.definition;

-- Allow lab technicians to view uploaded files
INSERT INTO storage.policies (name, bucket_id, operation, definition)
VALUES ('Lab technicians can view uploaded files', 'medical-documents', 'SELECT', 'auth.uid() IN (
  SELECT profiles.user_id 
  FROM profiles 
  WHERE profiles.role = ''lab_technician''::user_role
)')
ON CONFLICT (name, bucket_id) DO UPDATE SET
  definition = EXCLUDED.definition;