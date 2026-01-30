# Razorpay Integration Setup Guide

This guide provides step-by-step instructions for setting up Razorpay payment integration in your AIMMED application.

## Prerequisites

1. Create a Razorpay account at [https://razorpay.com](https://razorpay.com)
2. Complete KYC verification (required for live payments)
3. Note down your API credentials from the Razorpay Dashboard

## API Key Locations and Setup

### 1. Razorpay Dashboard Credentials

After creating your Razorpay account and completing verification:

1. **Login to Razorpay Dashboard**: [https://dashboard.razorpay.com](https://dashboard.razorpay.com)
2. **Navigate to Settings > API Keys**
3. **Generate API Keys** (if not already generated)
4. **Copy the following credentials**:
   - **Key ID** (starts with `rzp_test_` for test mode or `rzp_live_` for live mode)
   - **Key Secret** (starts with corresponding prefix)

### 2. Adding API Keys to Supabase

The Razorpay API keys need to be added as Supabase Edge Function secrets:

#### Step 1: Access Supabase Dashboard
1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Select your project: `byrkiflcagddyvqouqhl`
3. Navigate to **Settings** → **Edge Functions**

#### Step 2: Add Secrets
Add the following secrets in the Edge Functions settings:

| Secret Name | Value | Description |
|-------------|-------|-------------|
| `RAZORPAY_KEY_ID` | Your Razorpay Key ID | Public key for Razorpay checkout |
| `RAZORPAY_KEY_SECRET` | Your Razorpay Key Secret | Private key for payment verification |

**Important**: 
- For **Test Mode**: Use test keys (starting with `rzp_test_`)
- For **Production**: Use live keys (starting with `rzp_live_`)

### 3. Code Files Using Razorpay Integration

The following files contain Razorpay integration code:

#### Edge Functions
- **Location**: `supabase/functions/create-razorpay-order/index.ts`
  - **Purpose**: Creates Razorpay payment orders
  - **Uses**: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`

- **Location**: `supabase/functions/verify-payment/index.ts`
  - **Purpose**: Verifies payment signatures and updates subscriptions
  - **Uses**: `RAZORPAY_KEY_SECRET`

#### Frontend Components
- **Location**: `src/components/SubscriptionManagement.tsx`
  - **Purpose**: Handles subscription UI and payment flow
  - **Features**: 
    - Displays subscription plans
    - Initiates payment via Razorpay
    - Handles payment success/failure

## Environment Setup for Different Modes

### Test Mode (Development)
- Use Razorpay test credentials
- Test card details available at: [https://razorpay.com/docs/payments/payments/test-card-details/](https://razorpay.com/docs/payments/payments/test-card-details/)

### Live Mode (Production)
- Use Razorpay live credentials
- Ensure KYC is completed
- Enable only required payment methods

## Payment Flow

1. **User clicks "Upgrade Now"** → `SubscriptionManagement.tsx`
2. **Create order** → `create-razorpay-order` edge function
3. **Razorpay checkout opens** → User completes payment
4. **Payment verification** → `verify-payment` edge function
5. **Subscription activated** → Database updated

## Security Considerations

1. **Never expose Key Secret** in frontend code
2. **All payment verification** happens on the server (edge functions)
3. **Signature verification** ensures payment authenticity
4. **Use HTTPS** for all payment-related communications

## Testing

### Test Cards for Development
Use these test card details:

| Card Number | CVV | Expiry | Description |
|-------------|-----|--------|-------------|
| 4111111111111111 | 123 | 12/25 | Successful payment |
| 4000000000000002 | 123 | 12/25 | Declined payment |

### Webhook Testing (Optional)
If implementing webhooks:
- Use ngrok for local development
- Configure webhook URL in Razorpay Dashboard
- Verify webhook signatures

## Support and Documentation

- **Razorpay Docs**: [https://razorpay.com/docs/](https://razorpay.com/docs/)
- **Integration Guide**: [https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/)
- **Test Cards**: [https://razorpay.com/docs/payments/payments/test-card-details/](https://razorpay.com/docs/payments/payments/test-card-details/)

## Troubleshooting

### Common Issues

1. **"Invalid Key ID"**
   - Check if the correct key is set in Supabase secrets
   - Ensure test/live mode consistency

2. **"Payment verification failed"**
   - Verify signature calculation in `verify-payment` function
   - Check if key secret is correctly set

3. **"Order creation failed"**
   - Check edge function logs in Supabase dashboard
   - Verify user authentication

### Debug Steps
1. Check Supabase Edge Function logs
2. Verify API keys in Supabase dashboard
3. Test with Razorpay test credentials first
4. Check browser console for JavaScript errors

---

**Note**: This integration is already implemented in the codebase. You only need to add the API keys as described above to make it functional.