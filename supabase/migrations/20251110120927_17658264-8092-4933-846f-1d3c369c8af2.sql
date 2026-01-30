-- Schedule the appointment reminder check to run every hour
SELECT cron.schedule(
  'check-appointment-reminders-hourly',
  '0 * * * *',
  $$
  SELECT
    net.http_post(
        url:='https://byrkiflcagddyvqouqhl.supabase.co/functions/v1/check-appointment-reminders',
        headers:='{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ5cmtpZmxjYWdkZHl2cW91cWhsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM3MTA5MDMsImV4cCI6MjA2OTI4NjkwM30.1eLp8pG7_FF4nLOTCHdelZRQfu4gGH9-zSBS7VpRhng"}'::jsonb,
        body:='{}'::jsonb
    ) as request_id;
  $$
);