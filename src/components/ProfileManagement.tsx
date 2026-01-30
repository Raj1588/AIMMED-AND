import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { User, Save, Mail, Phone, Badge as BadgeIcon, LogOut, Upload, Camera } from "lucide-react";
import { PasswordSettings } from "@/components/PasswordSettings";

interface ProfileManagementProps {
  userProfile: any;
  onProfileUpdate: (profile: any) => void;
  onSignOut?: () => void;
}

export const ProfileManagement = ({ userProfile, onProfileUpdate, onSignOut }: ProfileManagementProps) => {
  const [isLoading, setIsLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    full_name: "",
    username: "",
    bio: "",
    phone: "",
    specialization: "",
    license_number: "",
    role: "",
    lab_name: "",
  });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const { toast } = useToast();

  // Debug log to check userProfile loading
  useEffect(() => {
    console.log("ProfileManagement userProfile:", userProfile);
  }, [userProfile]);

  // Don't render anything if userProfile is not loaded yet
  if (!userProfile || !userProfile.user_id) {
    return (
      <div className="flex items-center justify-center min-h-[400px] bg-gradient-to-br from-slate-50 to-blue-50 rounded-xl">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="text-muted-foreground animate-pulse">Loading profile...</p>
          <p className="text-xs text-muted-foreground">
            {!userProfile ? "No profile data" : "Missing user ID"}
          </p>
        </div>
      </div>
    );
  }

  useEffect(() => {
    if (userProfile && userProfile.user_id) {
      setFormData({
        full_name: userProfile.full_name || "",
        username: userProfile.username || "",
        bio: userProfile.bio || "",
        phone: userProfile.phone || "",
        specialization: userProfile.specialization || "",
        license_number: userProfile.license_number || "",
        role: userProfile.role || "",
        lab_name: userProfile.lab_name || "",
      });
    }
    setAvatarPreview(userProfile?.avatar_url || "");
  }, [userProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile?.user_id) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "User profile not loaded",
      });
      return;
    }

    setIsLoading(true);

    try {
      let avatarUrl = userProfile?.avatar_url;

      // Upload avatar if a new file was selected
      if (avatarFile) {
        const fileExt = avatarFile.name.split('.').pop();
        const fileName = `${userProfile.user_id}/avatar.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(fileName, avatarFile, {
            upsert: true
          });

        if (uploadError) {
          console.error('Avatar upload error:', uploadError);
          throw new Error('Failed to upload avatar');
        }

        const { data: urlData } = supabase.storage
          .from('avatars')
          .getPublicUrl(fileName);
        
        avatarUrl = urlData.publicUrl;
      }
      // Create update object without role for existing users
      const { role, ...baseData } = formData;
      const updateData = userProfile.created_at 
        ? { ...baseData, avatar_url: avatarUrl } // Include avatar_url and exclude role for existing users
        : { ...formData, avatar_url: avatarUrl, role: role as "doctor" | "nurse" | "admin" | "receptionist" | "lab_technician" }; // Include role and avatar_url for new users

      const { data, error } = await supabase
        .from("profiles")
        .update(updateData)
        .eq("user_id", userProfile.user_id)
        .select()
        .single();

      if (error) throw error;

      toast({ title: "Profile updated successfully" });
      onProfileUpdate(data);
      setAvatarFile(null); // Clear the file after successful upload
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update profile",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-lg">
          <User className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Profile Management
          </h1>
          <p className="text-gray-600">Manage your profile information and account settings</p>
        </div>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="profile">Profile Information</TabsTrigger>
          <TabsTrigger value="security">Security Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Profile Summary Card */}
              <Card className="hover-scale border-l-4 border-l-blue-500">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <User className="h-5 w-5" />
                    <span>Profile Summary</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                     <div className="text-center">
                       <div className="relative group">
                         <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2 overflow-hidden">
                           {avatarPreview || userProfile?.avatar_url ? (
                             <img 
                               src={avatarPreview || userProfile.avatar_url} 
                               alt="Profile" 
                               className="w-full h-full object-cover"
                             />
                           ) : (
                             <User className="h-10 w-10 text-blue-600" />
                           )}
                         </div>
                         <label htmlFor="avatar-upload" className="cursor-pointer">
                           <div className="absolute -bottom-1 -right-1 bg-blue-600 hover:bg-blue-700 text-white rounded-full p-1 shadow-lg transition-colors">
                             <Camera className="h-3 w-3" />
                           </div>
                           <input
                             id="avatar-upload"
                             type="file"
                             accept="image/*"
                             className="hidden"
                             onChange={(e) => {
                               const file = e.target.files?.[0];
                               if (file) {
                                 setAvatarFile(file);
                                 const reader = new FileReader();
                                 reader.onload = () => setAvatarPreview(reader.result as string);
                                 reader.readAsDataURL(file);
                               }
                             }}
                           />
                         </label>
                       </div>
                       <h3 className="font-semibold text-lg">{userProfile?.full_name || "User"}</h3>
                       <p className="text-sm text-gray-600 capitalize">{userProfile?.role || "User"}</p>
                     </div>
                    
                    <div className="space-y-2">
                      {userProfile?.specialization && (
                        <div className="flex items-center space-x-2 text-sm">
                          <BadgeIcon className="h-4 w-4 text-gray-400" />
                          <span>{userProfile.specialization}</span>
                        </div>
                      )}
                      {userProfile?.license_number && (
                        <div className="flex items-center space-x-2 text-sm">
                          <BadgeIcon className="h-4 w-4 text-gray-400" />
                          <span>License: {userProfile.license_number}</span>
                        </div>
                      )}
                      {userProfile?.lab_name && (
                        <div className="flex items-center space-x-2 text-sm">
                          <BadgeIcon className="h-4 w-4 text-gray-400" />
                          <span>Lab: {userProfile.lab_name}</span>
                        </div>
                      )}
                      {userProfile?.phone && (
                        <div className="flex items-center space-x-2 text-sm">
                          <Phone className="h-4 w-4 text-gray-400" />
                          <span>{userProfile.phone}</span>
                        </div>
                      )}
                    </div>

                     <div className="pt-4 border-t space-y-2">
                       <p className="text-xs text-gray-500">
                         Member since {new Date(userProfile?.created_at).toLocaleDateString()}
                       </p>
                       <p className="text-xs text-gray-500">
                         Status: {userProfile?.is_active ? "Active" : "Inactive"}
                       </p>
                       {onSignOut && (
                         <Button
                           variant="outline"
                           size="sm"
                           onClick={onSignOut}
                           className="w-full mt-2 text-red-600 border-red-200 hover:bg-red-50"
                         >
                           <LogOut className="mr-2 h-3 w-3" />
                           Logout
                         </Button>
                       )}
                     </div>
                  </div>
                </CardContent>
              </Card>

              {/* Profile Form */}
              <Card className="lg:col-span-2 hover-scale border-l-4 border-l-blue-500">
                <CardHeader>
                  <CardTitle>Edit Profile Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="full_name">Full Name</Label>
                        <Input
                          id="full_name"
                          value={formData.full_name}
                          onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="username">Username</Label>
                        <Input
                          id="username"
                          value={formData.username}
                          onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        value={formData.bio}
                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                        placeholder="Tell us about yourself..."
                        rows={3}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="(555) 123-4567"
                        />
                      </div>
                      <div>
                        <Label htmlFor="role">Role</Label>
                        <Select 
                          value={formData.role} 
                          onValueChange={(value) => setFormData({ ...formData, role: value })}
                          disabled={!!userProfile.created_at} // Disable for existing users
                        >
                          <SelectTrigger className={userProfile.created_at ? "opacity-60 cursor-not-allowed" : ""}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="doctor">Doctor</SelectItem>
                            <SelectItem value="nurse">Nurse</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                            <SelectItem value="receptionist">Receptionist</SelectItem>
                            <SelectItem value="lab_technician">Lab Technician</SelectItem>
                          </SelectContent>
                        </Select>
                        {userProfile.created_at && (
                          <p className="text-xs text-gray-500 mt-1">
                            Role cannot be changed after account creation
                          </p>
                        )}
                      </div>
                    </div>

                     {(formData.role === "doctor" || userProfile?.role === "doctor") && (
                       <div className="grid grid-cols-2 gap-4">
                         <div>
                           <Label htmlFor="specialization">Specialization</Label>
                           <Input
                             id="specialization"
                             value={formData.specialization}
                             onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                             placeholder="Cardiology, Dermatology, etc."
                           />
                         </div>
                         <div>
                           <Label htmlFor="license_number">License Number</Label>
                           <Input
                             id="license_number"
                             value={formData.license_number}
                             onChange={(e) => setFormData({ ...formData, license_number: e.target.value })}
                             placeholder="MD123456"
                           />
                         </div>
                       </div>
                     )}

                     {(formData.role === "lab_technician" || userProfile?.role === "lab_technician") && (
                       <div>
                         <Label htmlFor="lab_name">Lab Name</Label>
                         <Input
                           id="lab_name"
                           value={formData.lab_name}
                           onChange={(e) => setFormData({ ...formData, lab_name: e.target.value })}
                           placeholder="Enter lab name"
                           disabled={!!userProfile.created_at}
                         />
                         {userProfile.created_at && (
                           <p className="text-xs text-gray-500 mt-1">
                             Lab name cannot be changed after account creation
                           </p>
                         )}
                       </div>
                     )}

                    <div className="flex justify-end pt-4">
                      <Button type="submit" disabled={isLoading} className="hover-scale">
                        <Save className="mr-2 h-4 w-4" />
                        {isLoading ? "Saving..." : "Save Changes"}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Account Information */}
            <Card className="hover-scale border-l-4 border-l-blue-500">
              <CardHeader>
                <CardTitle>Account Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Account ID:</span>
                    <p className="text-gray-600 font-mono">{userProfile?.id?.slice(0, 8)}...</p>
                  </div>
                  <div>
                    <span className="font-medium">Created:</span>
                    <p className="text-gray-600">{new Date(userProfile?.created_at).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <span className="font-medium">Last Updated:</span>
                    <p className="text-gray-600">{new Date(userProfile?.updated_at).toLocaleDateString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="security">
          <PasswordSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
};