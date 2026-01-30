import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff, Save, Settings } from "lucide-react";

interface ProfileSettingsProps {
  userProfile: any;
}

export const ProfileSettings = ({ userProfile }: ProfileSettingsProps) => {
  const [medicalStoreApiKey, setMedicalStoreApiKey] = useState("");
  const [medicalStoreApiUrl, setMedicalStoreApiUrl] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (userProfile) {
      setMedicalStoreApiKey(userProfile.medical_store_api_key || "");
      setMedicalStoreApiUrl(userProfile.medical_store_api_url || "");
      setHospitalName(userProfile.hospital_name || "");
    }
  }, [userProfile]);

  const handleSaveSettings = async () => {
    setIsLoading(true);
    
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          medical_store_api_key: medicalStoreApiKey,
          medical_store_api_url: medicalStoreApiUrl,
          hospital_name: hospitalName,
        })
        .eq("user_id", userProfile.user_id);

      if (error) throw error;

      toast({
        title: "Settings Updated",
        description: "Your profile settings have been saved successfully.",
      });
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update profile settings",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2">
        <Settings className="h-6 w-6" />
        <h2 className="text-2xl font-bold">Profile Settings</h2>
      </div>

      <Card className="border-l-4 border-l-blue-500">
        <CardHeader>
          <CardTitle>Hospital Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="hospitalName">Hospital/Clinic Name</Label>
            <Input
              id="hospitalName"
              type="text"
              placeholder="Enter your hospital or clinic name"
              value={hospitalName}
              onChange={(e) => setHospitalName(e.target.value)}
            />
            <p className="text-sm text-gray-500">
              This name will appear on all printed medical reports and documents.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="border-l-4 border-l-blue-500">
        <CardHeader>
          <CardTitle>Medical Store Integration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="medicalStoreApiKey">Medical Store API Key</Label>
            <div className="relative">
              <Input
                id="medicalStoreApiKey"
                type={showApiKey ? "text" : "password"}
                placeholder="Enter your medical store API key"
                value={medicalStoreApiKey}
                onChange={(e) => setMedicalStoreApiKey(e.target.value)}
                className="pr-10"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                onClick={() => setShowApiKey(!showApiKey)}
              >
                {showApiKey ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>
            <p className="text-sm text-gray-500">
              This API key will be used for prescription synchronization with your preferred medical store.
              Each user can have their own API key for different medical store integrations.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="medicalStoreApiUrl">Medical Store API Endpoint URL</Label>
            <Input
              id="medicalStoreApiUrl"
              type="url"
              placeholder="https://your-medical-store-api.com/orders"
              value={medicalStoreApiUrl}
              onChange={(e) => setMedicalStoreApiUrl(e.target.value)}
            />
            <p className="text-sm text-gray-500">
              The API endpoint URL provided by your medical store for prescription sync.
            </p>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-semibold text-blue-800 mb-2">How to get your API credentials:</h4>
            <ol className="text-sm text-blue-700 list-decimal list-inside space-y-1">
              <li>Contact your medical store partner</li>
              <li>Request API access for prescription synchronization</li>
              <li>They will provide you with an API key and endpoint URL</li>
              <li>Enter both credentials here to enable automatic prescription sync</li>
            </ol>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSaveSettings} disabled={isLoading} className="hover-scale">
          {isLoading ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          Save Settings
        </Button>
      </div>
    </div>
  );
};