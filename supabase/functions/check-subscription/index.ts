import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CHECK-SUBSCRIPTION] ${step}${detailsStr}`);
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

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");
    
    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");
    logStep("User authenticated", { userId: user.id, email: user.email });

    // Check for existing subscription
    const { data: subscription, error: subError } = await supabaseClient
      .from("subscriptions")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (subError && subError.code !== 'PGRST116') {
      throw new Error(`Subscription query error: ${subError.message}`);
    }

    // If no subscription exists, create a free trial
    if (!subscription) {
      logStep("No subscription found, creating free trial");
      
      // Get user's sign-up date to start trial from then
      const { data: authUser, error: authError } = await supabaseClient.auth.admin.getUserById(user.id);
      if (authError) {
        throw new Error(`Failed to get user signup date: ${authError.message}`);
      }
      
      const signUpDate = new Date(authUser.user.created_at);
      const trialEndDate = new Date(signUpDate);
      trialEndDate.setDate(trialEndDate.getDate() + 30);

      const { data: newSubscription, error: insertError } = await supabaseClient
        .from("subscriptions")
        .insert({
          user_id: user.id,
          email: user.email,
          plan_type: 'monthly',
          amount: 400000, // Default to monthly plan amount
          status: 'trial',
          trial_start_date: signUpDate.toISOString(),
          trial_end_date: trialEndDate.toISOString(),
        })
        .select()
        .single();

      if (insertError) {
        throw new Error(`Failed to create trial subscription: ${insertError.message}`);
      }

      logStep("Free trial created", { subscriptionId: newSubscription.id });
      return new Response(JSON.stringify({
        status: 'trial',
        trial_end_date: trialEndDate.toISOString(),
        subscription: newSubscription
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // Check if trial has expired
    const now = new Date();
    const trialEndDate = new Date(subscription.trial_end_date);
    const isTrialExpired = now > trialEndDate && subscription.status === 'trial';

    if (isTrialExpired) {
      logStep("Trial expired, updating status");
      await supabaseClient
        .from("subscriptions")
        .update({ status: 'expired' })
        .eq("id", subscription.id);
      
      subscription.status = 'expired';
    }

    logStep("Subscription status checked", { 
      status: subscription.status, 
      trialEndDate: subscription.trial_end_date 
    });

    return new Response(JSON.stringify({
      status: subscription.status,
      trial_end_date: subscription.trial_end_date,
      subscription_end_date: subscription.subscription_end_date,
      subscription: subscription
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in check-subscription", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});