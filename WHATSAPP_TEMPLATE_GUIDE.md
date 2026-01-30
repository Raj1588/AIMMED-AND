# WhatsApp Appointment Reminder Template Guide

## Overview
This guide explains how to create and configure WhatsApp message templates for appointment reminders in AIMMED. Templates must be created in Meta Business Manager and approved before they can be used.

## Required Appointment Information

When creating an appointment in the system, ensure the following information is collected:

### Patient Information
- **First Name** - Patient's first name
- **Last Name** - Patient's last name  
- **Phone Number** - Patient's WhatsApp-enabled phone number (with country code)
- **Language Preference** - Patient's preferred language (English/Hindi/Gujarati)

### Appointment Details
- **Date** - Appointment date (YYYY-MM-DD format)
- **Time** - Appointment time (HH:MM format)
- **Doctor Name** - Full name of the attending doctor
- **Appointment Type** - Type of consultation/visit

## Message Template Format

### English Template
```
Hello {{1}},

This is a reminder for your appointment with Dr. {{2}}.

📅 Date: {{3}}
⏰ Time: {{4}}

Please arrive 10 minutes before your scheduled time.

If you need to reschedule, please contact us at least 24 hours in advance.

Thank you!
```

### Hindi Template (हिंदी)
```
नमस्ते {{1}},

यह डॉ. {{2}} के साथ आपकी अपॉइंटमेंट की रिमाइंडर है।

📅 तारीख: {{3}}
⏰ समय: {{4}}

कृपया अपने निर्धारित समय से 10 मिनट पहले पहुंचें।

यदि आपको रीशेड्यूल करना है, तो कृपया कम से कम 24 घंटे पहले हमसे संपर्क करें।

धन्यवाद!
```

### Gujarati Template (ગુજરાતી)
```
નમસ્તે {{1}},

આ ડૉ. {{2}} સાથેની તમારી એપોઇન્ટમેન્ટની રીમાઇન્ડર છે।

📅 તારીખ: {{3}}
⏰ સમય: {{4}}

કૃપા કરીને તમારા નિર્ધારિત સમય પહેલાં 10 મિનિટ પહોંચો.

જો તમારે રિશેડ્યૂલ કરવાની જરૂર હોય, તો કૃપા કરીને ઓછામાં ઓછા 24 કલાક પહેલાં અમારો સંપર્ક કરો.

આભાર!
```

## Creating Templates in Meta Business Manager

### Step 1: Access WhatsApp Manager
1. Go to [Meta Business Manager](https://business.facebook.com)
2. Navigate to WhatsApp Manager
3. Select your WhatsApp Business Account
4. Click on "Message Templates"

### Step 2: Create New Template
1. Click "Create Template"
2. Select category: "UTILITY" (for appointment reminders)
3. Enter template name: `appointment_reminder_en` (for English)
4. Select language: English

### Step 3: Configure Template Content
1. Add template body with variables:
   - {{1}} = Patient Name
   - {{2}} = Doctor Name
   - {{3}} = Appointment Date
   - {{4}} = Appointment Time

2. Add header (optional): "Appointment Reminder"
3. Add footer (optional): Clinic name or contact info
4. Add buttons (optional):
   - Quick Reply: "Confirm"
   - Quick Reply: "Reschedule"

### Step 4: Submit for Approval
1. Review template preview
2. Submit for Meta approval
3. Wait for approval (typically 24-48 hours)

### Step 5: Repeat for Other Languages
Create separate templates for Hindi and Gujarati:
- `appointment_reminder_hi` (Hindi)
- `appointment_reminder_gu` (Gujarati)

## Template Variables Mapping

| Variable | Appointment Field | Example |
|----------|------------------|---------|
| {{1}} | `patients.first_name` | "John" |
| {{2}} | `profiles.full_name` | "Smith" |
| {{3}} | `appointment_date` formatted | "March 15, 2024" |
| {{4}} | `appointment_time` | "10:30 AM" |

## Using Templates in Code

Once templates are approved, update the edge function to use template messages instead of text messages:

```typescript
// Using approved template
const response = await fetch(
  `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`,
  {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: phoneNumber,
      type: 'template',
      template: {
        name: 'appointment_reminder_en', // Use appropriate language template
        language: { code: 'en' },
        components: [
          {
            type: 'body',
            parameters: [
              { type: 'text', text: patientName },
              { type: 'text', text: doctorName },
              { type: 'text', text: formattedDate },
              { type: 'text', text: formattedTime }
            ]
          }
        ]
      }
    })
  }
);
```

## Testing Templates

### Test Mode (Development)
1. Add test phone numbers in Meta Business Manager
2. Go to WhatsApp Manager → Phone Numbers
3. Click "Manage phone number"
4. Add test recipient numbers
5. Send test messages to verify template

### Production Mode
1. Complete business verification with Meta
2. Get template approved
3. Remove test number restrictions
4. Send reminders to all patients

## Best Practices

1. **Keep Templates Simple**: Use clear, concise language
2. **Include Key Information**: Date, time, doctor name, location
3. **Add Action Items**: Confirmation/cancellation instructions
4. **Respect Language Preferences**: Always send in patient's preferred language
5. **Timing**: Send reminders 24 hours before appointment
6. **Compliance**: Follow WhatsApp Business Policy guidelines

## Template Categories

- **UTILITY**: For appointment reminders, confirmations (recommended)
- **MARKETING**: For promotional content (requires opt-in)
- **AUTHENTICATION**: For OTP and verification codes

## Common Issues

### Template Rejected
- Check for promotional language in utility templates
- Ensure proper grammar and formatting
- Remove marketing content from reminder messages

### Variables Not Working
- Verify correct variable numbering ({{1}}, {{2}}, etc.)
- Ensure variables match template definition
- Check parameter order in API call

### Messages Not Delivering
- Verify template is approved
- Check recipient number is in allowed list (test mode)
- Ensure phone number format includes country code

## Appointment Creation Checklist

When creating appointments in the system, ensure:
- ✅ Patient phone number is collected with country code
- ✅ Language preference is set
- ✅ Appointment date and time are confirmed
- ✅ Doctor is assigned
- ✅ Patient consent for WhatsApp messages is obtained
- ✅ Reminder preferences are recorded

## Support Resources

- [Meta WhatsApp Business API Documentation](https://developers.facebook.com/docs/whatsapp)
- [Message Templates Guide](https://developers.facebook.com/docs/whatsapp/message-templates)
- [WhatsApp Business Policy](https://www.whatsapp.com/legal/business-policy)

## Next Steps

1. Create templates in Meta Business Manager
2. Wait for approval
3. Update edge function to use template messages
4. Test with approved test numbers
5. Deploy to production after business verification
