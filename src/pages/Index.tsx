import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Stethoscope } from "lucide-react";
import { useRealtimeNotifications } from "@/hooks/useRealtimeNotifications";
import { GlobalSearch } from "@/components/GlobalSearch";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

const Index = () => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  // Enable real-time notifications
  useRealtimeNotifications();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setIsAuthenticated(!!session);
    };
    checkAuth();
  }, []);

  const handleSearchNavigation = (view: string, data?: any) => {
    if (isAuthenticated) {
      // Navigate to dashboard with the specific view and search data
      const searchParams = new URLSearchParams({ view });
      if (data) {
        Object.keys(data).forEach(key => {
          if (data[key]) {
            searchParams.append(key, data[key]);
          }
        });
      }
      navigate(`/dashboard?${searchParams.toString()}`);
    } else {
      // If not authenticated, redirect to auth page
      navigate("/auth");
    }
  };
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="min-h-screen flex items-center justify-center relative overflow-hidden" style={{ background: 'hsl(165, 20%, 96%)' }}>
        <div className="text-center space-y-12 p-8 relative z-10 max-w-5xl animate-fade-in">
          {/* AIMMED Header with Stethoscope */}
          <div className="flex items-center justify-center mb-8">
            <div className="relative mr-4">
              <Stethoscope className="h-16 w-16 text-primary drop-shadow-lg" />
            </div>
            <h1 className="aimmed-heading text-6xl lg:text-7xl">
              AIMMED
            </h1>
          </div>
          
          {/* Subtitle */}
          <p className="text-xl lg:text-2xl text-foreground max-w-4xl mx-auto leading-relaxed font-medium">
            Complete medical practice management system for doctors, nurses, and healthcare professionals.
          </p>
          
          {/* Search Bar */}
          <div className="my-8">
            <GlobalSearch onNavigate={handleSearchNavigation} />
          </div>
          
          {/* Feature Cards */}
          <div className="grid md:grid-cols-3 gap-8 my-16">
            <div className="feature-card text-center">
              <div className="color-square-blue mx-auto mb-6"></div>
              <h3 className="section-title-blue text-xl mb-4">Patient Management</h3>
              <p className="text-foreground leading-relaxed">
                Comprehensive patient records and history tracking
              </p>
            </div>
            
            <div className="feature-card text-center">
              <div className="color-square-green mx-auto mb-6"></div>
              <h3 className="section-title-green text-xl mb-4">Lab Integration</h3>
              <p className="text-foreground leading-relaxed">
                Seamless lab request and result management
              </p>
            </div>
            
            <div className="feature-card text-center">
              <div className="color-square-purple mx-auto mb-6"></div>
              <h3 className="section-title-purple text-xl mb-4">Smart Prescriptions</h3>
              <p className="text-foreground leading-relaxed">
                AI-powered prescription management with drug interactions
              </p>
            </div>
          </div>

          {/* Get Started Button */}
          <div className="mt-20">
            <Link to="/auth">
              <button className="btn-get-started text-lg font-semibold">
                Get Started
              </button>
            </Link>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Index;
