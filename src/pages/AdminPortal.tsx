import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { AdminUserManagement } from "@/components/AdminUserManagement";
import { AdminAnalytics } from "@/components/AdminAnalytics";
import { Users, Settings, LogOut, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

export const AdminPortal = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [activeTab, setActiveTab] = useState("users");
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    checkAdminAccess();
  }, []);

  const checkAdminAccess = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        navigate("/auth");
        return;
      }

      setUserEmail(user.email || "");

      // Ensure admin role exists for allowed emails (idempotent)
      await supabase.rpc("ensure_admin_role");

      const { data, error } = await supabase.rpc("is_admin");

      if (error) {
        console.error("Error checking admin status:", error);
        throw error;
      }

      if (!data) {
        toast({
          variant: "destructive",
          title: "Access Denied",
          description: "You do not have permission to access the admin portal",
        });
        navigate("/dashboard");
        return;
      }

      setIsAdmin(true);
    } catch (error) {
      console.error("Admin check error:", error);
      navigate("/dashboard");
    } finally {
      setLoading(false);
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  const sidebarItems = [
    { id: "users", icon: Users, label: "Users" },
    { id: "analytics", icon: Settings, label: "Analytics" },
    { id: "profile", icon: Settings, label: "Profile" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Dark Sidebar */}
      <aside className="w-64 bg-slate-800 text-white flex flex-col">
        <div className="p-6 flex items-center gap-3 border-b border-slate-700">
          <Menu className="h-6 w-6" />
          <span className="text-xl font-bold">Admin Portal</span>
        </div>
        
        <nav className="flex-1 p-4">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-colors ${
                activeTab === item.id
                  ? "bg-slate-700 text-white"
                  : "text-slate-300 hover:bg-slate-700/50 hover:text-white"
              }`}
            >
              <item.icon className="h-5 w-5" />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-700">
          <div className="mb-3 px-2">
            <p className="text-xs text-slate-400">Logged in as</p>
            <p className="text-sm text-white truncate">{userEmail}</p>
          </div>
          <Button
            variant="ghost"
            onClick={handleSignOut}
            className="w-full justify-start text-slate-300 hover:text-white hover:bg-slate-700"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {activeTab === "users" && <AdminUserManagement />}
        {activeTab === "analytics" && <AdminAnalytics />}
        {activeTab === "profile" && (
          <div className="p-8">
            <h2 className="text-2xl font-bold mb-4">Profile Settings</h2>
            <p className="text-muted-foreground">Profile settings coming soon...</p>
          </div>
        )}
      </main>
    </div>
  );
};