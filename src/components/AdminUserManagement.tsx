import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Check, X, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface UserData {
  user_id: string;
  email: string;
  full_name: string;
  phone: string;
  role: string;
  is_active: boolean;
  created_at: string;
  last_sign_in_at: string;
  subscription_plan: string;
  subscription_status: string;
  subscription_end_date: string;
}

export const AdminUserManagement = () => {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalUsers, setTotalUsers] = useState(0);
  const [todayUsers, setTodayUsers] = useState(0);
  const [deleteUserId, setDeleteUserId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase.rpc("get_all_user_details");

      if (error) throw error;

      setUsers(data || []);
      setTotalUsers(data?.length || 0);
      
      // Calculate today's users
      const today = new Date().toDateString();
      const todayCount = data?.filter(u => 
        new Date(u.created_at).toDateString() === today
      ).length || 0;
      setTodayUsers(todayCount);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load users",
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleUserStatus = async (userId: string, currentStatus: boolean) => {
    const action = currentStatus ? 'deactivate' : 'activate';
    if (!confirm(`Are you sure you want to ${action} this user account?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_active: !currentStatus })
        .eq('user_id', userId);

      if (error) throw error;

      toast({
        title: "Success",
        description: `User account ${currentStatus ? 'deactivated' : 'activated'} successfully. ${currentStatus ? 'The user will be immediately logged out.' : 'The user can now log in.'}`,
      });

      fetchUsers();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to update user status",
      });
    }
  };

  const manageSubscription = async (userId: string, newStatus: string) => {
    try {
      const { error } = await supabase.rpc("manage_user_subscription", {
        target_user_id: userId,
        new_status: newStatus,
      });

      if (error) throw error;

      const action = newStatus === "active" ? "activated" : "deactivated";
      toast({
        title: "Success",
        description: `User account ${action} successfully`,
      });

      fetchUsers();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to manage subscription",
      });
    }
  };

  const deleteUser = async (userId: string) => {
    try {
      const { error } = await supabase.rpc("admin_delete_user", {
        target_user_id: userId,
      });

      if (error) throw error;

      toast({
        title: "Success",
        description: "User account deleted successfully",
      });

      setDeleteUserId(null);
      fetchUsers();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to delete user",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-8 bg-slate-50">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">User Management Dashboard</h1>
      </div>

      {/* Stats Cards */}
      <div className="flex gap-6 mb-8">
        {/* Total Users Circle */}
        <div className="flex items-center justify-center">
          <div className="relative w-48 h-48">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="96"
                cy="96"
                r="80"
                stroke="#3b82f6"
                strokeWidth="12"
                fill="none"
                strokeDasharray="502.4"
                strokeDashoffset="125.6"
                className="transition-all duration-1000"
              />
              <circle
                cx="96"
                cy="96"
                r="80"
                stroke="#22c55e"
                strokeWidth="12"
                fill="none"
                strokeDasharray="502.4"
                strokeDashoffset="251.2"
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold text-slate-900">{totalUsers.toLocaleString()}</span>
              <span className="text-sm text-slate-600">Total Users Present</span>
            </div>
          </div>
        </div>

        {/* Today Users Circle */}
        <div className="flex items-center justify-center">
          <div className="relative w-48 h-48">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="96"
                cy="96"
                r="80"
                stroke="#ef4444"
                strokeWidth="12"
                fill="none"
                strokeDasharray="502.4"
                strokeDashoffset="125.6"
                className="transition-all duration-1000"
              />
              <circle
                cx="96"
                cy="96"
                r="80"
                stroke="#f97316"
                strokeWidth="12"
                fill="none"
                strokeDasharray="502.4"
                strokeDashoffset="251.2"
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold text-slate-900">{todayUsers.toLocaleString()}</span>
              <span className="text-sm text-slate-600">Users Created Today</span>
            </div>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg shadow">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Username</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Email</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Contact Number</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Account Status</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Subscription Plan</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {users.map((user) => {
                const isActive = user.subscription_status === "active" || user.subscription_status === "trial";
                const initials = user.full_name
                  ?.split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase() || "?";

                return (
                  <tr key={user.user_id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-slate-200 text-slate-700">
                            {initials}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-slate-900">
                          {user.full_name || "N/A"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-900">{user.email || "N/A"}</td>
                    <td className="px-6 py-4 text-slate-900">{user.phone || "N/A"}</td>
                    <td className="px-6 py-4">
                      <Badge variant={user.is_active ? "default" : "destructive"}>
                        {user.is_active ? "Active" : "Deactivated"}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium capitalize">
                            {user.subscription_plan || "None"}
                          </span>
                          <Badge
                            variant={
                              user.subscription_status === "active"
                                ? "default"
                                : user.subscription_status === "trial"
                                ? "secondary"
                                : "destructive"
                            }
                          >
                            {user.subscription_status}
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-500">
                          Created: {new Date(user.created_at).toLocaleDateString()}
                        </p>
                        {user.subscription_end_date && (
                          <p className="text-xs text-slate-500">
                            Expires: {new Date(user.subscription_end_date).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Button
                          variant={user.is_active ? "destructive" : "default"}
                          size="sm"
                          onClick={() => toggleUserStatus(user.user_id, user.is_active)}
                        >
                          {user.is_active ? 'Deactivate Account' : 'Activate Account'}
                        </Button>
                        {isActive ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => manageSubscription(user.user_id, "cancelled")}
                            className="border-orange-500 text-orange-600 hover:bg-orange-50"
                          >
                            <X className="h-4 w-4 mr-1" />
                            Suspend Sub
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => manageSubscription(user.user_id, "active")}
                            className="border-green-500 text-green-600 hover:bg-green-50"
                          >
                            <Check className="h-4 w-4 mr-1" />
                            Restore Sub
                          </Button>
                        )}
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => setDeleteUserId(user.user_id)}
                          className="bg-red-500 hover:bg-red-600"
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteUserId} onOpenChange={() => setDeleteUserId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this user's account and all associated data. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteUserId && deleteUser(deleteUserId)}
              className="bg-red-500 hover:bg-red-600"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};