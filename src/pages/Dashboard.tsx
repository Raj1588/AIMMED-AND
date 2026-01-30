import { useState, useEffect } from "react";
import { useRealtimeNotifications } from "@/hooks/useRealtimeNotifications";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { User, Session } from "@supabase/supabase-js";
import { useToast } from "@/hooks/use-toast";
import { Sidebar, SidebarContent, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { DashboardHeader } from "@/components/DashboardHeader";
import { PatientManagement } from "@/components/PatientManagement";
import { AppointmentManagement } from "@/components/AppointmentManagement";
import { MedicalRecords } from "@/components/MedicalRecords";
import { PrescriptionManagement } from "@/components/PrescriptionManagement";
import { LabResults } from "@/components/LabResults";
import { LabCommunications } from "@/components/LabCommunications";
import { UnifiedLabSystem } from "@/components/UnifiedLabSystem";
import { DocumentManagement } from "@/components/DocumentManagement";
import { DashboardOverview } from "@/components/DashboardOverview";
import { ProfileManagement } from "@/components/ProfileManagement";
import { ProfileSettings } from "@/components/ProfileSettings";
import { ReminderHistory } from "@/components/ReminderHistory";
import { SubscriptionManagement } from "@/components/SubscriptionManagement";
import { WhatsAppSettings } from "@/components/WhatsAppSettings";
import { useAccountStatus } from "@/hooks/useAccountStatus";

const Dashboard = () => {
  const [user, setUser] = useState<User | null>(null);
  
  // Enable real-time notifications
  useRealtimeNotifications();
  const { isCheckingStatus } = useAccountStatus();
  const [session, setSession] = useState<Session | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [activeView, setActiveView] = useState("overview");
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();

  // Check for view parameter and search data from search navigation
  useEffect(() => {
    const viewParam = searchParams.get('view');
    const patientId = searchParams.get('patientId');
    
    if (viewParam) {
      setActiveView(viewParam);
    }
    
    // Store search data for components to use
    if (patientId) {
      sessionStorage.setItem('selectedPatientId', patientId);
    }
  }, [searchParams]);

  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!mounted) return;
      
      setSession(session);
      setUser(session?.user ?? null);
      
      if (!session) {
        navigate("/auth");
      } else {
        await fetchUserProfile(session.user.id);
      }
    };

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return;
        
        setSession(session);
        setUser(session?.user ?? null);
        
        if (!session) {
          navigate("/auth");
        } else if (event === 'SIGNED_IN') {
          await fetchUserProfile(session.user.id);
        }
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [navigate]);

  const fetchUserProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      if (error) {
        console.error("Error fetching profile:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load user profile",
        });
      } else if (data) {
        setUserProfile(data);
        // Set default view based on user role
        if (data.role?.toString() === 'lab_technician') {
          setActiveView('lab-management');
        }
      } else {
        // No profile found, create one from auth metadata (fallback)
        console.log("No profile found for user, creating a new one...");
        const { data: userRes } = await supabase.auth.getUser();
        const authUser = userRes.user;
        const meta: any = authUser?.user_metadata || {};
        const newProfile = {
          user_id: userId,
          full_name: meta.full_name || "",
          username: meta.username || "",
          role: (meta.role || 'doctor') as any,
          specialization: meta.specialization || "",
          license_number: meta.license_number || "",
          lab_name: meta.lab_name || "",
          hospital_name: meta.hospital_name || "",
        };

        const { data: upserted, error: upsertError } = await supabase
          .from("profiles")
          .upsert(newProfile, { onConflict: 'user_id' })
          .select("*")
          .maybeSingle();

        if (upsertError) {
          console.error("Error creating profile:", upsertError);
          toast({
            variant: "destructive",
            title: "Profile setup failed",
            description: "We couldn't initialize your profile. Please try again.",
          });
        } else if (upserted) {
          setUserProfile(upserted);
          if (upserted.role?.toString() === 'lab_technician') {
            setActiveView('lab-management');
          }
        }
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({
        variant: "destructive",
        title: "Error signing out",
        description: error.message,
      });
    } else {
      navigate("/auth");
    }
  };

  if (isLoading || isCheckingStatus) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  const renderActiveView = () => {
    switch (activeView) {
      case "overview":
        return <DashboardOverview userProfile={userProfile} onNavigateToSubscription={() => setActiveView("subscription")} />;
      case "patients-opd":
        return <PatientManagement userProfile={userProfile} patientType="OPD" />;
      case "patients-ipd":
        return <PatientManagement userProfile={userProfile} patientType="IPD" />;
      case "appointments":
        return <AppointmentManagement userProfile={userProfile} />;
      case "medical-records":
        return <MedicalRecords userProfile={userProfile} />;
      case "prescriptions":
        return <PrescriptionManagement userProfile={userProfile} />;
      case "lab-management":
        return <UnifiedLabSystem userProfile={userProfile} />;
      case "lab-results":
        return <UnifiedLabSystem userProfile={userProfile} />;
      case "lab-communications":
        return <UnifiedLabSystem userProfile={userProfile} />;
      case "documents":
        return <DocumentManagement userProfile={userProfile} />;
      case "reminders":
        return <ReminderHistory userProfile={userProfile} />;
      case "subscription":
        return <SubscriptionManagement userProfile={userProfile} />;
      case "profile":
        return <ProfileManagement userProfile={userProfile} onProfileUpdate={setUserProfile} onSignOut={handleSignOut} />;
      case "profile-settings":
        return <ProfileSettings userProfile={userProfile} />;
      case "whatsapp-settings":
        return <WhatsAppSettings />;
      default:
        // For lab technicians, default to lab-management instead of overview
        if (userProfile?.role?.toString() === 'lab_technician') {
          return <UnifiedLabSystem userProfile={userProfile} />;
        }
        return <DashboardOverview userProfile={userProfile} onNavigateToSubscription={() => setActiveView("subscription")} />;
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex flex-col md:flex-row w-full bg-background">
        <DashboardSidebar 
          activeView={activeView} 
          setActiveView={setActiveView}
          userProfile={userProfile}
        />
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          <div className="flex items-center md:hidden px-3 py-2 border-b bg-background">
            <SidebarTrigger />
            <span className="ml-2 font-semibold text-gradient">AIMMED</span>
          </div>
          <DashboardHeader 
            user={user} 
            userProfile={userProfile} 
            onSignOut={handleSignOut}
            onNavigate={setActiveView}
          />
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-3 sm:p-4 md:p-6">
            {renderActiveView()}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Dashboard;