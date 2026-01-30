-- Check if medical-documents bucket exists and is properly configured
SELECT * FROM storage.buckets WHERE id = 'medical-documents';

-- If bucket doesn't exist or isn't public, create it with proper policies
INSERT INTO storage.buckets (id, name, public) 
VALUES ('medical-documents', 'medical-documents', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Create storage policies for medical documents
CREATE POLICY "Allow viewing medical documents" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'medical-documents' AND 
       auth.uid() IN (
         SELECT uploaded_by FROM medical_documents 
         WHERE file_path = name
         UNION
         SELECT created_by FROM patients 
         WHERE id IN (
           SELECT patient_id FROM medical_documents 
           WHERE file_path = name
         )
       ));

CREATE POLICY "Allow uploading medical documents" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'medical-documents' AND 
            auth.uid() IN (
              SELECT user_id FROM profiles 
              WHERE role IN ('doctor', 'nurse', 'admin')
            ));

CREATE POLICY "Allow updating medical documents" 
ON storage.objects 
FOR UPDATE 
USING (bucket_id = 'medical-documents' AND 
       auth.uid() IN (
         SELECT uploaded_by FROM medical_documents 
         WHERE file_path = name
       ));