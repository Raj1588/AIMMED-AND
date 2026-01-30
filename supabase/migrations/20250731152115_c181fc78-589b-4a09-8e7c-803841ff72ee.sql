-- Create prescription sync logs table for medical store integration
CREATE TABLE public.prescription_sync_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  prescription_id UUID NOT NULL,
  medical_store_order_id TEXT,
  sync_status TEXT CHECK (sync_status IN ('pending', 'completed', 'failed')) DEFAULT 'pending',
  sync_response JSONB,
  synced_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on prescription_sync_logs
ALTER TABLE public.prescription_sync_logs ENABLE ROW LEVEL SECURITY;

-- Create policy for doctors to view sync logs
CREATE POLICY "Doctors can view prescription sync logs"
ON public.prescription_sync_logs
FOR SELECT
USING (auth.uid() IN (
  SELECT profiles.user_id 
  FROM profiles 
  WHERE profiles.role = ANY(ARRAY['doctor'::user_role, 'admin'::user_role])
));