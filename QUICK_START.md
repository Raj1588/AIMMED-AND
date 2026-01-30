# 🚀 AIMMED Quick Start Guide

## Prerequisites Checklist

- [ ] Node.js 18+ installed
- [ ] GitHub account created
- [ ] Supabase project configured
- [ ] WhatsApp Business API access (for reminders)

## 1️⃣ Initial Setup

### Clone and Install
```bash
git clone https://github.com/YOUR_USERNAME/aimmed-clinic-flow.git
cd aimmed-clinic-flow
npm install
```

### Environment Configuration
The app is pre-configured with Supabase. No additional .env setup needed for development.

## 2️⃣ Development

### Run Locally
```bash
npm run dev
```
Access at: http://localhost:5173

### Run with Electron (Desktop)
```bash
npm run electron:dev
```

## 3️⃣ Enable Automated Reminders

### A. Set Up WhatsApp Template

1. Go to [Meta Business Suite](https://business.facebook.com/)
2. Create template named: `appointment_reminder`
3. Add 4 parameters: Patient Name, Doctor Name, Date, Time
4. Get approval (usually 24-48 hours)

### B. Add Supabase Secrets

Go to: https://supabase.com/dashboard/project/byrkiflcagddyvqouqhl/settings/functions

Add these secrets:
```
WHATSAPP_ACCESS_TOKEN=your_token_here
WHATSAPP_PHONE_NUMBER_ID=your_phone_id_here
WHATSAPP_TEMPLATE_NAME=appointment_reminder
WHATSAPP_TEMPLATE_LANGUAGE=en
```

### C. Enable Cron Job

Run in Supabase SQL Editor:

```sql
-- Enable extensions
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Schedule hourly reminder checks
SELECT cron.schedule(
  'check-appointment-reminders-hourly',
  '0 * * * *',
  $$
  SELECT net.http_post(
    url := 'https://byrkiflcagddyvqouqhl.supabase.co/functions/v1/check-appointment-reminders',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer YOUR_SERVICE_ROLE_KEY"}'::jsonb,
    body := '{}'::jsonb
  ) as request_id;
  $$
);
```

Replace `YOUR_SERVICE_ROLE_KEY` with your actual service role key.

### D. Test Reminder System

```bash
# Create test appointment 24 hours ahead
# Then manually trigger check:

curl -X POST 'https://byrkiflcagddyvqouqhl.supabase.co/functions/v1/check-appointment-reminders' \
  -H 'Authorization: Bearer YOUR_SERVICE_ROLE_KEY' \
  -H 'Content-Type: application/json'
```

## 4️⃣ Deploy to Production

### Connect to GitHub

1. Go to your repository settings
2. Copy the GitHub Actions workflow files
3. Push to repository

### Create Release

```bash
# Tag and push new version
git tag v1.0.0
git push origin v1.0.0
```

GitHub Actions will automatically:
- ✅ Build web app
- ✅ Build Android APK
- ✅ Build Windows EXE
- ✅ Build macOS DMG
- ✅ Build Linux AppImage
- ✅ Create GitHub Release with downloads

### Configure App Signing (Optional)

For production Android builds, add to GitHub Secrets:
- `ANDROID_KEYSTORE_BASE64`
- `KEYSTORE_PASSWORD`
- `KEY_ALIAS`
- `KEY_PASSWORD`

## 5️⃣ Verify Everything Works

### Check Reminders
```sql
-- View upcoming appointments
SELECT 
  a.appointment_date,
  a.reminder_sent,
  p.first_name || ' ' || p.last_name as patient_name,
  p.phone
FROM appointments a
JOIN patients p ON p.id = a.patient_id
WHERE a.appointment_date > NOW()
  AND a.appointment_date < NOW() + INTERVAL '48 hours'
ORDER BY a.appointment_date;
```

### Monitor Cron Job
```sql
-- Check job status
SELECT * FROM cron.job_run_details 
ORDER BY start_time DESC 
LIMIT 5;
```

### View Edge Function Logs
- Go to: https://supabase.com/dashboard/project/byrkiflcagddyvqouqhl/functions
- Select function: `check-appointment-reminders`
- View logs

## 6️⃣ Download Apps

After GitHub Actions completes:

1. Go to: https://github.com/YOUR_USERNAME/aimmed-clinic-flow/releases
2. Download appropriate version:
   - 🌐 Web: `aimmed-web-vX.X.X.zip`
   - 📱 Android: `aimmed-android-vX.X.X.apk`
   - 🪟 Windows: `AIMMED-Setup-X.X.X.exe`
   - 🍎 macOS: `AIMMED-X.X.X.dmg`
   - 🐧 Linux: `AIMMED-X.X.X.AppImage`

## 📚 Documentation

- **Build System**: See `BUILD_DOCUMENTATION.md`
- **Reminder System**: See `REMINDER_SYSTEM_DOCUMENTATION.md`
- **Desktop App**: See `DESKTOP_APP_README.md`
- **API Setup**: See `API_SETUP.md`

## 🆘 Troubleshooting

### Reminders Not Working?
1. Check WhatsApp template is approved
2. Verify secrets are set correctly
3. Check cron job is running
4. View edge function logs

### Build Failing?
1. Check GitHub Actions logs
2. Ensure all dependencies installed
3. Verify configuration files

### Can't Install App?
- **Android**: Enable "Unknown Sources"
- **macOS**: Right-click → Open
- **Windows**: Click "More info" → "Run anyway"

## 🎯 Next Steps

- [ ] Customize WhatsApp templates
- [ ] Add more reminder intervals
- [ ] Set up analytics tracking
- [ ] Configure auto-updates
- [ ] Add SMS fallback
- [ ] Publish to app stores

## 💡 Pro Tips

1. **Test locally first**: Always test changes before pushing
2. **Use semantic versioning**: v1.0.0, v1.1.0, v1.1.1
3. **Monitor logs**: Check edge function logs regularly
4. **Backup database**: Regular Supabase backups
5. **Rate limits**: Monitor WhatsApp API usage

## 📞 Support

Need help? Check:
- GitHub Issues
- Supabase Discord
- Documentation files

---

✅ **You're all set!** Your clinic management system is ready with automated reminders and cross-platform builds.
