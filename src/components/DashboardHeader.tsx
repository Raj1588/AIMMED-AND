import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { LogOut, Settings, User as UserIcon, Search } from "lucide-react";
import { User } from "@supabase/supabase-js";
import { GlobalSearch } from "./GlobalSearch";
import { NotificationBell } from "./NotificationBell";
import { LanguageSelector } from "./LanguageSelector";
import { useTranslation } from 'react-i18next';

interface DashboardHeaderProps {
  user: User | null;
  userProfile: any;
  onSignOut: () => void;
  onNavigate?: (view: string) => void;
}

export const DashboardHeader = ({ user, userProfile, onSignOut, onNavigate }: DashboardHeaderProps) => {
  const { t } = useTranslation();
  
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  };

  return (
    <header className="bg-background border-b px-3 sm:px-4 md:px-6 py-3 md:py-4 flex justify-between items-center animate-fade-in shadow-sm">
      <div className="animate-scale-in min-w-0 flex-shrink">
        <h1 className="text-base sm:text-lg font-bold text-gradient mb-0.5 sm:mb-1">AIMMED</h1>
        <h2 className="text-sm sm:text-xl font-semibold text-foreground truncate">
          {userProfile?.role === 'doctor' ? 'Dr. ' : ''}{userProfile?.full_name || user?.email}
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground capitalize hidden sm:block">
          {userProfile?.role || 'User'} {t('dashboard')}
        </p>
      </div>
      
      <div className="flex items-center space-x-2 sm:space-x-3 md:space-x-4 animate-scale-in flex-shrink-0">
        <NotificationBell userProfile={userProfile} />
        <div className="hidden sm:block">
          <LanguageSelector />
        </div>
        <div className="hidden md:block">
          <GlobalSearch onNavigate={onNavigate} />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-8 w-8 sm:h-10 sm:w-10 rounded-full">
              <Avatar className="h-8 w-8 sm:h-10 sm:w-10">
                <AvatarImage src={userProfile?.avatar_url} alt={userProfile?.full_name} />
                <AvatarFallback className="text-xs sm:text-sm">
                  {userProfile?.full_name ? getInitials(userProfile.full_name) : 'U'}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">
                  {userProfile?.full_name || 'User'}
                </p>
                <p className="text-xs leading-none text-muted-foreground truncate">
                  {user?.email}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {/* Show search on mobile */}
            <DropdownMenuItem className="md:hidden" onClick={() => onNavigate?.('profile')}>
              <Search className="mr-2 h-4 w-4" />
              <span>Search</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onNavigate?.('profile')}>
              <UserIcon className="mr-2 h-4 w-4" />
              <span>{t('profile')}</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onNavigate?.('profile-settings')}>
              <Settings className="mr-2 h-4 w-4" />
              <span>{t('settings')}</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onSignOut()}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>{t('logout')}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};