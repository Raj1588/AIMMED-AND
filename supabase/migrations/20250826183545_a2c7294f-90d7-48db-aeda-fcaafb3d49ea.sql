-- Ensure lab technicians can view files they uploaded to storage
-- Create policy for lab technicians to view files they uploaded

-- Create policy for lab technicians to access result files they uploaded
CREATE POLICY IF NOT EXISTS "Lab technicians can view uploaded results"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'medical-documents' 
  AND auth.uid() IN (
    SELECT lr.assigned_technician_id
    FROM public.lab_requests lr
    WHERE lr.result_file_path = name
      AND lr.assigned_technician_id = auth.uid()
  )
  AND EXISTS (
    SELECT 1 FROM public.profiles pr
    WHERE pr.user_id = auth.uid() AND pr.role = 'lab_technician'
  )
);