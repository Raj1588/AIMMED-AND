import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Calendar, Crown, Clock, Zap, CheckCircle, Star, Users, Database, Shield } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from 'react-i18next';

interface TrialLandingPageProps {
  userProfile: any;
  onNavigateToSubscription: () => void;
}

export const TrialLandingPage = ({ userProfile, onNavigateToSubscription }: TrialLandingPageProps) => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [subscription, setSubscription] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [trialProgress, setTrialProgress] = useState(0);
  const [daysRemaining, setDaysRemaining] = useState(0);

  useEffect(() => {
    checkSubscription();
  }, []);

  const checkSubscription = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (error) throw error;
      
      if (data) {
        // Check if subscription is expired
        const expiryDate = new Date(data.subscription_end_date);
        const now = new Date();
        
        if (expiryDate < now && data.status !== 'expired') {
          await supabase
            .from('subscriptions')
            .update({ status: 'expired' })
            .eq('user_id', user.id);
          
          data.status = 'expired';
        }

        setSubscription(data);
        calculateTrialProgress(data);
      }
    } catch (error) {
      console.error('Error checking subscription:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateTrialProgress = (sub: any) => {
    if (sub.status === 'trial' && sub.trial_start_date && sub.trial_end_date) {
      const startDate = new Date(sub.trial_start_date);
      const endDate = new Date(sub.trial_end_date);
      const currentDate = new Date();
      
      const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
      const remainingDays = Math.ceil((endDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
      const passedDays = totalDays - remainingDays;
      
      const progress = Math.max(0, Math.min(100, (passedDays / totalDays) * 100));
      
      setTrialProgress(progress);
      setDaysRemaining(Math.max(0, remainingDays));
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const trialFeatures = [
    {
      icon: Users,
      title: "Unlimited Patients",
      description: "Manage unlimited patient records and medical history"
    },
    {
      icon: Calendar,
      title: "Appointment Scheduling",
      description: "Schedule and manage appointments with automated reminders"
    },
    {
      icon: Database,
      title: "Lab Management",
      description: "Request lab tests and receive results digitally"
    },
    {
      icon: Shield,
      title: "Secure & Private",
      description: "HIPAA-compliant data security and privacy protection"
    }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center mb-4">
          <div className="p-4 bg-gradient-to-r from-primary to-accent rounded-2xl shadow-lg">
            <Crown className="h-8 w-8 text-white" />
          </div>
        </div>
        <h1 className="text-4xl font-bold text-gradient mb-4">
          Welcome to AIMMED Premium Trial!
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Explore all premium features for 30 days, completely free. No credit card required.
        </p>
      </div>

      {/* Trial Status Card */}
      {subscription?.status === 'trial' && (
        <Card className="border-l-4 border-l-primary shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center space-x-2 text-primary">
                  <Clock className="h-5 w-5" />
                  <span>Your Free Trial</span>
                </CardTitle>
                <p className="text-muted-foreground mt-1">
                  Trial expires on {formatDate(subscription.trial_end_date)}
                </p>
              </div>
              <Badge variant={daysRemaining > 7 ? "default" : daysRemaining > 3 ? "secondary" : "destructive"} className="text-lg px-3 py-1">
                {daysRemaining} days left
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm text-muted-foreground mb-2">
                  <span>Trial Progress</span>
                  <span>{Math.round(trialProgress)}% completed</span>
                </div>
                <Progress value={trialProgress} className="h-3" />
              </div>
              
              {daysRemaining <= 7 && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2 text-amber-800">
                    <Clock className="h-4 w-4" />
                    <span className="font-medium">Trial ending soon!</span>
                  </div>
                  <p className="text-amber-700 text-sm mt-1">
                    Upgrade now to continue enjoying all premium features without interruption.
                  </p>
                  <Button 
                    onClick={onNavigateToSubscription}
                    className="mt-3 gradient-primary hover-scale"
                    size="sm"
                  >
                    <Zap className="mr-2 h-4 w-4" />
                    Upgrade Now
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Features Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {trialFeatures.map((feature, index) => (
          <Card key={index} className="feature-card hover:shadow-xl transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                  <div className="flex items-center mt-3 text-green-600">
                    <CheckCircle className="h-4 w-4 mr-1" />
                    <span className="text-sm font-medium">Included in trial</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Call to Action */}
      <Card className="bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20">
        <CardContent className="p-8 text-center">
          <div className="flex items-center justify-center mb-4">
            <Star className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold mb-4">Ready to get started?</h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            Begin managing your practice with AIMMED's comprehensive medical management system.
          </p>
          <div className="flex gap-4 justify-center">
            <Button 
              onClick={onNavigateToSubscription}
              className="gradient-primary hover-scale"
              size="lg"
            >
              <Crown className="mr-2 h-5 w-5" />
              View Subscription Plans
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};