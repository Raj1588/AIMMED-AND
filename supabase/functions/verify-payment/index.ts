import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[VERIFY-PAYMENT] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    logStep("Function started");

    const razorpayKeySecret = Deno.env.get("RAZORPAY_KEY_SECRET");
    if (!razorpayKeySecret) {
      throw new Error("Razorpay secret key not configured");
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");
    
    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");

    const { paymentId, orderId, signature, planType } = await req.json();
    
    if (!paymentId || !orderId || !signature || !planType) {
      throw new Error("Missing payment verification data");
    }

    logStep("Payment verification started", { paymentId, orderId, planType });

    // Verify signature
    const crypto = await import("node:crypto");
    const expectedSignature = crypto
      .createHmac("sha256", razorpayKeySecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    if (expectedSignature !== signature) {
      throw new Error("Invalid payment signature");
    }

    logStep("Payment signature verified");

    // Get plan details
    const { data: plan, error: planError } = await supabaseClient
      .from("subscription_plans")
      .select("*")
      .eq("plan_type", planType)
      .single();

    if (planError || !plan) {
      throw new Error("Plan not found");
    }

    // Calculate subscription dates
    const now = new Date();
    const subscriptionEndDate = new Date();
    subscriptionEndDate.setMonth(subscriptionEndDate.getMonth() + plan.duration_months);
    
    const nextBillingDate = new Date(subscriptionEndDate);

    // Update user subscription
    const { error: updateError } = await supabaseClient
      .from("subscriptions")
      .upsert({
        user_id: user.id,
        email: user.email,
        plan_type: planType,
        amount: plan.amount,
        status: 'active',
        subscription_start_date: now.toISOString(),
        subscription_end_date: subscriptionEndDate.toISOString(),
        next_billing_date: nextBillingDate.toISOString(),
      }, {
        onConflict: 'user_id'
      });

    if (updateError) {
      throw new Error(`Failed to update subscription: ${updateError.message}`);
    }

    logStep("Subscription updated successfully", { 
      subscriptionEndDate: subscriptionEndDate.toISOString(),
      nextBillingDate: nextBillingDate.toISOString()
    });

    return new Response(JSON.stringify({
      success: true,
      message: "Payment verified and subscription activated",
      subscription: {
        status: 'active',
        plan_type: planType,
        subscription_end_date: subscriptionEndDate.toISOString(),
        next_billing_date: nextBillingDate.toISOString()
      }
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in verify-payment", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});