import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Crown, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface SubscriptionProps {
  userProfile: any;
}

export const SubscriptionManagement = ({ userProfile }: SubscriptionProps) => {
  const { toast } = useToast();
  const [subscription, setSubscription] = useState<any>(null);
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPlans, setShowPlans] = useState(false);

  useEffect(() => {
    loadSubscriptionData();
  }, []);

  const loadSubscriptionData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const userRole = userProfile?.role || 'doctor';

      const [subscriptionResult, plansResult] = await Promise.all([
        supabase
          .from('subscriptions')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle(),
        supabase
          .from('subscription_plans')
          .select('*')
          .eq('is_active', true)
          .eq('role', userRole)
          .order('amount', { ascending: true })
      ]);

      if (subscriptionResult.error && subscriptionResult.error.code !== 'PGRST116') {
        throw subscriptionResult.error;
      }

      // Check if subscription is expired
      if (subscriptionResult.data) {
        const expiryDate = new Date(subscriptionResult.data.subscription_end_date);
        const now = new Date();
        
        if (expiryDate < now && subscriptionResult.data.status !== 'expired') {
          // Update status to expired
          await supabase
            .from('subscriptions')
            .update({ status: 'expired' })
            .eq('user_id', user.id);
          
          subscriptionResult.data.status = 'expired';
        }
      }
      
      setSubscription(subscriptionResult.data);
      setShowPlans(!subscriptionResult.data);

      if (plansResult.error) throw plansResult.error;
      setPlans(plansResult.data || []);

    } catch (error) {
      console.error('Error loading subscription:', error);
      toast({
        title: "Error",
        description: "Failed to load subscription data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPlan = async (plan: any) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Use server timestamp by calling now() in the query
      const durationDays = plan.duration_months * 30;
      
      const { error } = await supabase
        .from('subscriptions')
        .upsert({
          user_id: user.id,
          email: user.email || '',
          plan_type: plan.plan_type,
          amount: plan.amount,
          status: 'active',
          trial_start_date: new Date().toISOString(),
          trial_end_date: new Date().toISOString(),
          subscription_start_date: new Date().toISOString(),
          subscription_end_date: new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000).toISOString(),
          next_billing_date: new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000).toISOString(),
        }, { onConflict: 'user_id' });

      if (error) throw error;

      toast({
        title: "Plan Activated",
        description: `Your ${plan.plan_name} plan is now active!`,
      });

      await loadSubscriptionData();
      setShowPlans(false);
    } catch (error) {
      console.error('Error selecting plan:', error);
      toast({
        title: "Error",
        description: "Failed to activate plan",
        variant: "destructive",
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getPlanDisplayName = (planType: string) => {
    if (planType === 'monthly_3000') return 'Monthly';
    if (planType === 'yearly_36000') return 'Yearly';
    if (planType === 'monthly_unlimited') return 'Pay Per Patient';
    return planType.charAt(0).toUpperCase() + planType.slice(1);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // If user has a subscription, show only current subscription info
  if (subscription && !showPlans) {
    const isExpired = subscription.status === 'expired';
    const expiryDate = new Date(subscription.subscription_end_date);
    
    return (
      <div className="max-w-2xl mx-auto space-y-6 p-6">
        <Card className="border-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Crown className="h-8 w-8 text-primary" />
                <div>
                  <CardTitle className="text-2xl">Subscription Info</CardTitle>
                  <CardDescription>Your current subscription details</CardDescription>
                </div>
              </div>
              <Badge 
                className="text-base px-4 py-1"
                variant={isExpired ? 'destructive' : 'default'}
              >
                {subscription.status.toUpperCase()}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-8">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Plan Type</p>
                <p className="text-2xl font-semibold">
                  {getPlanDisplayName(subscription.plan_type)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  {isExpired ? 'Expired On' : 'Renews On'}
                </p>
                <p className="text-2xl font-semibold">
                  {formatDate(subscription.subscription_end_date)}
                </p>
              </div>
            </div>

            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => setShowPlans(true)}
            >
              View All Plans
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show available plans for selection
  return (
    <div className="max-w-6xl mx-auto space-y-8 p-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold">Choose Your Plan</h2>
        <p className="text-muted-foreground">Select the perfect plan for your practice</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const isYearly = plan.plan_type === 'yearly' || plan.plan_type === 'yearly_36000';
          const isUnlimited = plan.plan_type === 'monthly_unlimited';
          
          return (
            <Card 
              key={plan.id} 
              className={`relative ${isYearly ? 'border-primary border-2 shadow-xl' : 'border-2'}`}
            >
              {isYearly && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground px-4 py-1">
                    BEST VALUE
                  </Badge>
                </div>
              )}
              
              <CardHeader className="space-y-4">
                <CardTitle className="text-2xl">{plan.plan_name}</CardTitle>
                <div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold">
                      {isUnlimited ? '₹2' : `₹${(plan.amount / 100).toLocaleString()}`}
                    </span>
                    <span className="text-muted-foreground">
                      /{plan.duration_months === 1 ? (isUnlimited ? 'patient' : 'month') : 'year'}
                    </span>
                  </div>
                  {isYearly && (
                    <p className="text-green-600 font-semibold mt-2">
                      Save ₹6,000 per year
                    </p>
                  )}
                  {isUnlimited && (
                    <p className="text-sm text-muted-foreground mt-2">
                      Pay only for what you use
                    </p>
                  )}
                </div>
              </CardHeader>
              
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  {plan.patient_limit && (
                    <div className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                      <p className="text-sm">
                        {plan.patient_limit.toLocaleString()} patients included
                      </p>
                    </div>
                  )}
                  {isUnlimited && (
                    <div className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                      <p className="text-sm">Unlimited patients</p>
                    </div>
                  )}
                  {plan.overage_rate && (
                    <div className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                      <p className="text-sm">
                        ₹{plan.overage_rate} per patient after limit
                      </p>
                    </div>
                  )}
                  <div className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                    <p className="text-sm">
                      {plan.duration_months === 1 ? 'Monthly' : 'Annual'} billing
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                    <p className="text-sm">Full access to all features</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                    <p className="text-sm">Priority support</p>
                  </div>
                </div>

                <Button
                  className="w-full"
                  variant={isYearly ? "default" : "outline"}
                  size="lg"
                  onClick={() => handleSelectPlan(plan)}
                >
                  Select Plan
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {subscription && (
        <div className="text-center">
          <Button 
            variant="ghost"
            onClick={() => setShowPlans(false)}
          >
            Back to Current Subscription
          </Button>
        </div>
      )}
    </div>
  );
};
