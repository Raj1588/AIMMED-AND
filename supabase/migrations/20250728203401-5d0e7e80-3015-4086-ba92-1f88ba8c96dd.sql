-- Enable the necessary extensions for cron jobs
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Create a cron job to check for appointment reminders every hour
-- This will run the check-appointment-reminders function every hour
SELECT cron.schedule(
  'appointment-reminders-check',
  '0 * * * *', -- Every hour at minute 0
  $$
  SELECT
    net.http_post(
        url:='https://byrkiflcagddyvqouqhl.supabase.co/functions/v1/check-appointment-reminders',
        headers:='{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ5cmtpZmxjYWdkZHl2cW91cWhsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzcxMDkwMywiZXhwIjoyMDY5Mjg2OTAzfQ.B9hLkp38xPRBNdwQynyOKStTYDzYJGwsA3jg5-E0cYM"}'::jsonb,
        body:='{}'::jsonb
    ) as request_id;
  $$
);

-- You can also create a more frequent check (every 30 minutes) during business hours
SELECT cron.schedule(
  'appointment-reminders-business-hours',
  '*/30 8-18 * * 1-6', -- Every 30 minutes from 8 AM to 6 PM, Monday to Saturday
  $$
  SELECT
    net.http_post(
        url:='https://byrkiflcagddyvqouqhl.supabase.co/functions/v1/check-appointment-reminders',
        headers:='{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ5cmtpZmxjYWdkZHl2cW91cWhsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzcxMDkwMywiZXhwIjoyMDY5Mjg2OTAzfQ.B9hLkp38xPRBNdwQynyOKStTYDzYJGwsA3jg5-E0cYM"}'::jsonb,
        body:='{}'::jsonb
    ) as request_id;
  $$
);