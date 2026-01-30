-- ================================================
-- AIMMED REMINDER SYSTEM SETUP
-- ================================================
-- Run this SQL in your Supabase SQL Editor to enable automated reminders
-- URL: https://supabase.com/dashboard/project/byrkiflcagddyvqouqhl/sql/new

-- Step 1: Enable Required Extensions
-- ================================================
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Step 2: Schedule Hourly Reminder Check
-- ================================================
-- This job runs at the start of every hour (e.g., 1:00, 2:00, 3:00)
-- It checks for appointments scheduled 24 hours ahead and sends reminders

SELECT cron.schedule(
  'check-appointment-reminders-every-minute',
  '* * * * *', -- Every minute
  $$
  SELECT
    net.http_post(
      url := 'https://byrkiflcagddyvqouqhl.supabase.co/functions/v1/check-appointment-reminders',
      headers := '{"Content-Type": "application/json", "Authorization": "Bearer YOUR_SERVICE_ROLE_KEY"}'::jsonb,
      body := '{}'::jsonb
    ) as request_id;
  $$
);

-- IMPORTANT: Replace YOUR_SERVICE_ROLE_KEY above with your actual service role key
-- Find it at: https://supabase.com/dashboard/project/byrkiflcagddyvqouqhl/settings/api

-- ================================================
-- VERIFICATION QUERIES
-- ================================================

-- Check if the cron job was created successfully
SELECT 
  jobid, 
  jobname, 
  schedule, 
  active 
FROM cron.job
WHERE jobname = 'check-appointment-reminders-every-minute';

-- View recent job runs (useful for monitoring)
SELECT 
  jobid,
  runid,
  job_pid,
  database,
  username,
  command,
  status,
  return_message,
  start_time,
  end_time
FROM cron.job_run_details
WHERE jobid = (
  SELECT jobid 
  FROM cron.job 
  WHERE jobname = 'check-appointment-reminders-every-minute'
)
ORDER BY start_time DESC
LIMIT 10;

-- ================================================
-- OPTIONAL: TEST THE REMINDER SYSTEM
-- ================================================

-- Create a test appointment 24 hours from now
-- (Replace UUIDs with valid patient_id and doctor_id from your database)

/*
INSERT INTO appointments (
  patient_id,
  doctor_id,
  appointment_date,
  status,
  reminder_sent,
  reason_for_visit
) VALUES (
  'YOUR_PATIENT_UUID_HERE'::uuid,
  'YOUR_DOCTOR_UUID_HERE'::uuid,
  NOW() + INTERVAL '24 hours',
  'scheduled',
  false,
  'Test Appointment'
);
*/

-- View appointments scheduled 24 hours ahead (to verify test data)
SELECT 
  a.id,
  a.appointment_date,
  a.reminder_sent,
  a.status,
  p.first_name || ' ' || p.last_name as patient_name,
  p.phone,
  pr.full_name as doctor_name
FROM appointments a
JOIN patients p ON p.id = a.patient_id
JOIN profiles pr ON pr.user_id = a.doctor_id
WHERE a.appointment_date BETWEEN NOW() + INTERVAL '23 hours' AND NOW() + INTERVAL '25 hours'
  AND a.reminder_sent = false
ORDER BY a.appointment_date;

-- ================================================
-- TROUBLESHOOTING
-- ================================================

-- If you need to delete the cron job and start over:
/*
SELECT cron.unschedule('check-appointment-reminders-every-minute');
*/

-- Check cron job logs for errors:
SELECT * FROM cron.job_run_details 
WHERE status = 'failed'
ORDER BY start_time DESC 
LIMIT 10;

-- View all scheduled jobs:
SELECT * FROM cron.job;

-- Manually trigger the reminder check (for testing):
/*
SELECT
  net.http_post(
    url := 'https://byrkiflcagddyvqouqhl.supabase.co/functions/v1/check-appointment-reminders',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer YOUR_SERVICE_ROLE_KEY"}'::jsonb,
    body := '{}'::jsonb
  );
*/

-- ================================================
-- NOTES
-- ================================================
-- 1. Make sure to set WhatsApp secrets in Supabase Dashboard:
--    - WHATSAPP_ACCESS_TOKEN
--    - WHATSAPP_PHONE_NUMBER_ID
--    - WHATSAPP_TEMPLATE_NAME
--    - WHATSAPP_TEMPLATE_LANGUAGE
--
-- 2. Ensure your WhatsApp template is approved in Meta Business Manager
--
-- 3. Monitor edge function logs at:
--    https://supabase.com/dashboard/project/byrkiflcagddyvqouqhl/functions/check-appointment-reminders/logs
--
-- 4. The cron job runs in UTC time, but the function handles IST conversion
--
-- 5. Reminders are sent for appointments with status 'scheduled' or 'confirmed'
