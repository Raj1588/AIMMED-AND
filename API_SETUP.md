# AIMMED API Setup Guide

This guide provides step-by-step instructions for setting up all required API integrations in your AIMMED application.

## Overview

Your AIMMED application requires the following API integrations:
1. **Razorpay** - For payment processing and subscription management
2. **Meta WhatsApp Business Platform** - For sending appointment reminders via WhatsApp

## Prerequisites

- Access to your Supabase project dashboard
- Your Supabase project ID: `byrkiflcagddyvqouqhl`

## 1. Razorpay Integration Setup

### Step 1: Create Razorpay Account
1. Visit [https://razorpay.com](https://razorpay.com)
2. Sign up for a new account or log in to existing account
3. Complete the KYC verification process (required for live payments)
4. Wait for account approval (usually takes 24-48 hours)

### Step 2: Get Razorpay API Credentials
1. **Login to Razorpay Dashboard**: [https://dashboard.razorpay.com](https://dashboard.razorpay.com)
2. **Navigate to Settings**: Click on "Settings" in the left sidebar
3. **Go to API Keys**: Click on "API Keys" under Account & Settings
4. **Generate Keys** (if not already generated):
   - Click "Generate Key" button
   - Download the keys immediately (you won't be able to see the secret again)
5. **Copy the credentials**:
   - **Key ID** (starts with `rzp_test_` for test mode or `rzp_live_` for live mode)
   - **Key Secret** (starts with corresponding prefix)

### Step 3: Test vs Live Mode
- **Test Mode**: Use for development and testing
  - Keys start with `rzp_test_`
  - Use test card details for payments
- **Live Mode**: Use for production
  - Keys start with `rzp_live_`
  - Requires completed KYC verification
  - Real money transactions

## 2. Meta WhatsApp Business Platform Setup

### Step 1: Create Meta Business Account
1. Visit [Meta Business Suite](https://business.facebook.com)
2. Create or select your business account
3. Navigate to [Meta for Developers](https://developers.facebook.com)
4. Create a new app and select "Business" as the app type

### Step 2: Set Up WhatsApp Business API
1. **Add WhatsApp Product**: 
   - In your app dashboard, add the WhatsApp product
   - Follow the setup wizard

2. **Get Phone Number**:
   - Go to WhatsApp > Getting Started
   - Add a phone number for your business
   - Complete phone number verification (OTP will be sent via SMS)

3. **Get Credentials**:
   - **Access Token**: 
     - Go to WhatsApp > API Setup
     - Generate a permanent access token (System User token recommended)
     - Copy and save it securely (you won't be able to see it again)
   - **Phone Number ID**: 
     - Found in WhatsApp > API Setup
     - Copy the Phone Number ID (not your actual phone number)
   - **Business Account ID**: 
     - Found in Settings > Business Settings
     - Copy your WhatsApp Business Account ID

### Step 3: Configure Webhook (Optional for Delivery Status)
1. Go to WhatsApp > Configuration
2. Add your webhook URL (your app URL + `/webhooks/whatsapp`)
3. Verify the webhook token
4. Subscribe to message status events

### Important Notes:
- **Test Mode**: Allows up to 5 test phone numbers. Add them in API Setup > Test Numbers
- **Production**: Submit your app for Meta review to send messages to any number
- **Message Templates**: May require approval for certain types of content
- **Rate Limits**: Free tier has limits; check Meta's pricing for higher volumes

## 3. Adding API Keys to Supabase

### Step 1: Access Supabase Dashboard
1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Select your project: `byrkiflcagddyvqouqhl`
3. Navigate to **Settings** → **Edge Functions**

### Step 2: Add Razorpay Secrets
In the Edge Functions settings, add these secrets:

| Secret Name | Value | Example |
|-------------|-------|---------|
| `RAZORPAY_KEY_ID` | Your Razorpay Key ID | `rzp_test_1234567890abcdef` |
| `RAZORPAY_KEY_SECRET` | Your Razorpay Key Secret | `abcdef1234567890abcdef1234567890` |

### Step 3: Add WhatsApp Secrets
Add these additional secrets:

| Secret Name | Value | Example |
|-------------|-------|---------|
| `WHATSAPP_ACCESS_TOKEN` | Your WhatsApp permanent access token | `EAABsb...` (very long token) |
| `WHATSAPP_PHONE_NUMBER_ID` | Your WhatsApp phone number ID | `123456789012345` |
| `WHATSAPP_BUSINESS_ACCOUNT_ID` | Your Business Account ID | `987654321098765` |

### Step 4: Save and Verify
1. Click "Add secret" for each entry
2. Ensure all 5 secrets are added:
   - ✅ RAZORPAY_KEY_ID
   - ✅ RAZORPAY_KEY_SECRET
   - ✅ WHATSAPP_ACCESS_TOKEN
   - ✅ WHATSAPP_PHONE_NUMBER_ID
   - ✅ WHATSAPP_BUSINESS_ACCOUNT_ID

## 4. Testing Your Integrations

### Testing Razorpay (Test Mode)
1. Use test credentials (`rzp_test_` keys)
2. Test with these card details:
   - **Card Number**: `4111111111111111`
   - **CVV**: `123`
   - **Expiry**: `12/25`
   - **Cardholder**: Any name

### Testing WhatsApp
1. **Add Test Numbers**:
   - Go to Meta for Developers > Your App > WhatsApp > API Setup
   - Add up to 5 test phone numbers
   - Each test number will receive a code via WhatsApp to verify

2. **Send Test Message**:
   - Use your application to send a test WhatsApp reminder
   - Check delivery status in Meta Business Manager
   - Verify message appears in WhatsApp on test number

3. **Check Logs**:
   - Go to Meta Business Manager > WhatsApp Manager
   - Check Analytics for message delivery status
   - View any error messages or failed deliveries

## 5. Going Live

### Razorpay Live Mode
1. Complete KYC verification in Razorpay dashboard
2. Wait for approval
3. Generate live API keys (`rzp_live_` prefix)
4. Update the secrets in Supabase with live keys

### WhatsApp Live Mode
1. **Complete Business Verification**:
   - Submit business documentation to Meta
   - Wait for verification (1-3 business days)

2. **Submit App for Review**:
   - Go to App Review section in Meta for Developers
   - Request advanced messaging permissions
   - Provide required documentation and use cases
   - Wait for approval (can take several days)

3. **Go Live**:
   - Once approved, your app can send messages to any WhatsApp number
   - Same API credentials work for production
   - Monitor usage and stay within rate limits

## 6. Security Best Practices

### Important Security Notes:
- ✅ **DO**: Store all API keys in Supabase Edge Function secrets
- ❌ **DON'T**: Expose API keys in frontend code
- ❌ **DON'T**: Store API keys in environment files
- ❌ **DON'T**: Share API keys in public repositories

### Key Protection:
- Razorpay Key Secret is **never** exposed to frontend
- All payment verification happens on server (Edge Functions)
- WhatsApp Access Token is only used in Edge Functions
- Use permanent System User tokens for production (don't expire)

## 7. Troubleshooting

### Common Razorpay Issues:
1. **"Invalid Key ID"**
   - Check if correct key is added in Supabase secrets
   - Ensure test/live mode consistency

2. **"Payment verification failed"**
   - Verify Key Secret is correctly set
   - Check Edge Function logs in Supabase

### Common WhatsApp Issues:
1. **"Message not delivered"**
   - Verify phone number format (must include country code, e.g., 919876543210)
   - Check if recipient's number is registered on WhatsApp
   - Verify access token hasn't expired
   - Check if you've hit rate limits

2. **"(#131009) Parameter value is not valid"**
   - Check phone number format (no + sign, just digits with country code)
   - Verify Phone Number ID is correct

3. **"(#368) Temporarily blocked for policy violations"**
   - Your number may be temporarily restricted
   - Check message content for policy violations
   - Contact Meta support

4. **"API authentication failed"**
   - Verify access token is correctly added to Supabase
   - Check if token has expired (use permanent token)
   - Ensure token has required permissions

### Debug Steps:
1. Check Supabase Edge Function logs:
   - Go to Functions → send-whatsapp-reminder → Logs
   - Look for detailed error messages
2. Check Meta Business Manager:
   - Go to WhatsApp Manager → Analytics
   - View message delivery status and errors
3. Test with official Meta API explorer first
4. Verify all secrets are added correctly in Supabase

## 8. Support Resources

### Razorpay:
- **Documentation**: [https://razorpay.com/docs/](https://razorpay.com/docs/)
- **Test Cards**: [https://razorpay.com/docs/payments/payments/test-card-details/](https://razorpay.com/docs/payments/payments/test-card-details/)
- **Support**: [https://razorpay.com/support/](https://razorpay.com/support/)

### Meta WhatsApp Business Platform:
- **Documentation**: [https://developers.facebook.com/docs/whatsapp/](https://developers.facebook.com/docs/whatsapp/)
- **Cloud API Guide**: [https://developers.facebook.com/docs/whatsapp/cloud-api/](https://developers.facebook.com/docs/whatsapp/cloud-api/)
- **Business Manager**: [https://business.facebook.com/](https://business.facebook.com/)
- **Support**: [https://business.facebook.com/business/help](https://business.facebook.com/business/help)

### Supabase:
- **Edge Functions**: [https://supabase.com/docs/guides/functions](https://supabase.com/docs/guides/functions)
- **Secrets Management**: [https://supabase.com/docs/guides/functions/secrets](https://supabase.com/docs/guides/functions/secrets)

---

## Quick Setup Checklist

- [ ] Create Razorpay account and get API keys
- [ ] Create Meta Business account and set up WhatsApp
- [ ] Get WhatsApp permanent access token, Phone Number ID, and Business Account ID
- [ ] Add `RAZORPAY_KEY_ID` to Supabase secrets
- [ ] Add `RAZORPAY_KEY_SECRET` to Supabase secrets  
- [ ] Add `WHATSAPP_ACCESS_TOKEN` to Supabase secrets
- [ ] Add `WHATSAPP_PHONE_NUMBER_ID` to Supabase secrets
- [ ] Add `WHATSAPP_BUSINESS_ACCOUNT_ID` to Supabase secrets
- [ ] Test Razorpay payment with test cards
- [ ] Add test phone numbers in Meta dashboard
- [ ] Test WhatsApp message delivery
- [ ] Submit Meta app for review when ready for production
- [ ] Go live when all approvals are complete

**Your AIMMED application will be fully functional once all API keys are added to Supabase Edge Function secrets!**
