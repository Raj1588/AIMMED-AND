import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

export const useAccountStatus = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isCheckingStatus, setIsCheckingStatus] = useState(true);

  useEffect(() => {
    let isMounted = true;
    let channel: any = null;

    const setupRealtimeAndChecks = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        if (!user) {
          setIsCheckingStatus(false);
          return;
        }

        // Initial check if user account is active
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('is_active')
          .eq('user_id', user.id)
          .single();

        if (error) {
          console.error('Error checking account status:', error);
          setIsCheckingStatus(false);
          return;
        }

        if (profile && !profile.is_active) {
          // Account is deactivated - force logout
          await supabase.auth.signOut();
          
          if (isMounted) {
            toast({
              title: "Account Deactivated",
              description: "Your account has been deactivated by the administrator. Please contact support.",
              variant: "destructive",
            });
            navigate('/auth');
          }
          return;
        }

        setIsCheckingStatus(false);

        // Set up realtime subscription with correct user ID
        channel = supabase
          .channel('account-status-changes')
          .on(
            'postgres_changes',
            {
              event: 'UPDATE',
              schema: 'public',
              table: 'profiles',
              filter: `user_id=eq.${user.id}`,
            },
            (payload: any) => {
              if (payload.new && !payload.new.is_active) {
                // Account was just deactivated - force logout
                supabase.auth.signOut().then(() => {
                  if (isMounted) {
                    toast({
                      title: "Account Deactivated",
                      description: "Your account has been deactivated by the administrator. Please contact support.",
                      variant: "destructive",
                    });
                    navigate('/auth');
                  }
                });
              }
            }
          )
          .subscribe();

      } catch (error) {
        console.error('Account status setup error:', error);
        setIsCheckingStatus(false);
      }
    };

    setupRealtimeAndChecks();

    return () => {
      isMounted = false;
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [toast, navigate]);

  return { isCheckingStatus };
};
