import { 
  Users, 
  Calendar, 
  FileText, 
  Pill, 
  TestTube, 
  FolderOpen, 
  BarChart3, 
  User,
  Stethoscope,
  ChevronDown,
  Building,
  UserPlus,
  Settings,
  Crown,
  Shield
} from "lucide-react";
import { Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useState } from "react";
import { useTranslation } from 'react-i18next';
import { useAdminCheck } from "@/hooks/useAdminCheck";
import { useNavigate } from "react-router-dom";

interface DashboardSidebarProps {
  activeView: string;
  setActiveView: (view: string) => void;
  userProfile: any;
}

export const DashboardSidebar = ({ activeView, setActiveView, userProfile }: DashboardSidebarProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isAdmin } = useAdminCheck();
  const [isPatientsOpen, setIsPatientsOpen] = useState(false);
  
  const menuItems = [
    { id: "overview", label: t('overview'), icon: BarChart3 },
    { id: "appointments", label: t('appointments'), icon: Calendar },
    { id: "medical-records", label: t('medicalRecords'), icon: FileText },
    { id: "prescriptions", label: t('prescriptions'), icon: Pill },
    { id: "lab-management", label: t('labManagement'), icon: TestTube },
    { id: "documents", label: t('documents'), icon: FolderOpen },
    { id: "reminders", label: t('reminderHistory'), icon: TestTube },
    { id: "subscription", label: t('subscription'), icon: Crown },
    { id: "profile", label: t('profile'), icon: User },
    { id: "profile-settings", label: t('settings'), icon: Settings },
  ];

  // Filter menu items based on user role
  const filteredMenuItems = menuItems.filter(item => {
    if (!userProfile?.role) return true;
    
    if (userProfile.role === 'receptionist') {
      return ['overview', 'appointments', 'subscription', 'profile', 'profile-settings'].includes(item.id);
    }
    
    if (userProfile.role === 'lab_technician') {
      return ['lab-management', 'subscription', 'profile', 'profile-settings'].includes(item.id);
    }
    
    return true; // All other roles can see all items
  });

  return (
    <Sidebar className="w-64 border-r bg-gradient-to-b from-slate-50 to-white shadow-lg animate-slide-in-right">
      <SidebarHeader className="p-6 border-b gradient-primary text-white">
        <div className="flex items-center space-x-3 animate-fade-in">
          <div className="p-2 glass-effect rounded-lg">
            <Stethoscope className="h-6 w-6 text-white animate-bounce-gentle" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white animate-pulse-glow">AIMMED</h1>
            <p className="text-sm text-white/80">Medical Practice</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="p-4">
        <SidebarMenu>
          {/* Overview - Hidden for lab technicians */}
          {userProfile?.role !== 'lab_technician' && (
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => setActiveView('overview')}
                className={`sidebar-item w-full justify-start px-4 py-3 rounded-lg transition-all duration-200 hover-scale ${
                  activeView === 'overview'
                    ? "gradient-primary text-white font-medium shadow-md"
                    : "text-foreground hover:gradient-secondary hover:text-white"
                }`}
              >
                <BarChart3 className="h-5 w-5 mr-3 transition-transform duration-200 group-hover:scale-110" />
                <span className="transition-all duration-200">{t('overview')}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}

          {/* Patients Dropdown - Hidden for lab technicians */}
          {userProfile?.role !== 'lab_technician' && (
            <SidebarMenuItem>
              <Collapsible open={isPatientsOpen} onOpenChange={setIsPatientsOpen}>
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton
                    className={`sidebar-item w-full justify-between px-4 py-3 rounded-lg transition-all duration-200 hover-scale ${
                      activeView.includes('patients') 
                        ? "gradient-primary text-white font-medium shadow-md"
                        : "text-foreground hover:gradient-secondary hover:text-white"
                    }`}
                  >
                    <div className="flex items-center">
                      <Users className="h-5 w-5 mr-3 transition-transform duration-200 group-hover:scale-110" />
                      <span className="transition-all duration-200">{t('patients')}</span>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isPatientsOpen ? 'rotate-180' : ''}`} />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent className="ml-4 mt-2 space-y-1 animate-fade-in">
                  <SidebarMenuButton
                    onClick={() => setActiveView('patients-opd')}
                    className={`sidebar-item w-full justify-start px-4 py-2 rounded-lg transition-all duration-200 hover-scale ${
                      activeView === 'patients-opd'
                        ? "gradient-secondary text-white font-medium shadow-sm"
                        : "text-muted-foreground hover:gradient-secondary hover:text-white"
                    }`}
                  >
                    <UserPlus className="h-4 w-4 mr-3" />
                    <span>{t('opdPatients')}</span>
                  </SidebarMenuButton>
                  <SidebarMenuButton
                    onClick={() => setActiveView('patients-ipd')}
                    className={`sidebar-item w-full justify-start px-4 py-2 rounded-lg transition-all duration-200 hover-scale ${
                      activeView === 'patients-ipd'
                        ? "gradient-secondary text-white font-medium shadow-sm"
                        : "text-muted-foreground hover:gradient-secondary hover:text-white"
                    }`}
                  >
                    <Building className="h-4 w-4 mr-3" />
                    <span>{t('ipdPatients')}</span>
                  </SidebarMenuButton>
                </CollapsibleContent>
              </Collapsible>
            </SidebarMenuItem>
          )}

          {/* Other Menu Items (excluding overview) */}
          {filteredMenuItems.filter(item => item.id !== 'overview').map((item) => {
            const Icon = item.icon;
            return (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton
                  onClick={() => setActiveView(item.id)}
                  className={`sidebar-item w-full justify-start px-4 py-3 rounded-lg transition-all duration-200 hover-scale ${
                    activeView === item.id
                      ? "gradient-primary text-white font-medium shadow-md"
                      : "text-foreground hover:gradient-secondary hover:text-white"
                  }`}
                >
                  <Icon className="h-5 w-5 mr-3 transition-transform duration-200 group-hover:scale-110" />
                  <span className="transition-all duration-200">{item.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}

          {/* Admin Portal Link - Only visible to admins */}
          {isAdmin && (
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => navigate("/admin")}
                className="sidebar-item w-full justify-start px-4 py-3 rounded-lg transition-all duration-200 hover-scale bg-amber-500/10 text-amber-700 hover:bg-amber-500/20 border border-amber-500/30"
              >
                <Shield className="h-5 w-5 mr-3 transition-transform duration-200 group-hover:scale-110" />
                <span className="transition-all duration-200 font-medium">Admin Portal</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
        </SidebarMenu>
      </SidebarContent>
      
      {/* Copyright footer */}
      <div className="p-4 border-t bg-gradient-to-r from-slate-50 to-white">
        <p className="text-xs text-center text-muted-foreground animate-fade-in">
          ⓒ 2025 All rights reserved, AIMMED by Acceleott
        </p>
      </div>
    </Sidebar>
  );
};