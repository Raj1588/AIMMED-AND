import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertCircle, ExternalLink } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export function WhatsAppSettings() {
  const { toast } = useToast();
  const [templateName, setTemplateName] = useState("appointment_reminder");
  const [templateLanguage, setTemplateLanguage] = useState("en");

  const handleUpdateSecrets = () => {
    toast({
      title: "Update Required",
      description: "Click the button below to update your WhatsApp secrets in Supabase.",
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>WhatsApp Template Configuration</CardTitle>
        <CardDescription>
          Configure your WhatsApp message template settings. Make sure the template is approved in Meta Business Manager.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="templateName">Template Name</Label>
          <Input
            id="templateName"
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            placeholder="appointment_reminder"
          />
          <p className="text-sm text-muted-foreground">
            The name of your approved WhatsApp message template in Meta Business Manager
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="templateLanguage">Template Language</Label>
          <Select value={templateLanguage} onValueChange={setTemplateLanguage}>
            <SelectTrigger id="templateLanguage">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English (en)</SelectItem>
              <SelectItem value="hi">Hindi (hi)</SelectItem>
              <SelectItem value="gu">Gujarati (gu)</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-sm text-muted-foreground">
            The language code of your template (must match Meta Business Manager)
          </p>
        </div>

        <div className="space-y-2">
          <Label>Required Template Variables</Label>
          <div className="text-sm text-muted-foreground space-y-1">
            <p className="font-medium">Your template MUST include these 4 variables in this exact order:</p>
            <ul className="list-disc list-inside pl-2">
              <li>{'{{1}}'}: Patient Name</li>
              <li>{'{{2}}'}: Doctor Name</li>
              <li>{'{{3}}'}: Appointment Date</li>
              <li>{'{{4}}'}: Appointment Time</li>
            </ul>
            <p className="text-xs text-amber-600 mt-2">⚠️ Order matters! If your template variables are in a different order, messages will fail.</p>
          </div>
        </div>

        <Alert className="mb-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            To update these settings, you need to update the Supabase secrets. Click the button below to access the Supabase Edge Functions secrets page.
          </AlertDescription>
        </Alert>

        <div className="space-y-3">
          <div className="p-4 bg-muted rounded-lg space-y-2">
            <p className="text-sm font-medium">Current Configuration:</p>
            <div className="space-y-1 text-sm">
              <p>Template Name: <code className="bg-background px-2 py-1 rounded">{templateName}</code></p>
              <p>Language: <code className="bg-background px-2 py-1 rounded">{templateLanguage}</code></p>
            </div>
          </div>

          <Button 
            onClick={() => window.open(`https://supabase.com/dashboard/project/byrkiflcagddyvqouqhl/settings/functions`, '_blank')}
            className="w-full"
          >
            <ExternalLink className="mr-2 h-4 w-4" />
            Update Secrets in Supabase
          </Button>

          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm font-medium mb-2">How to Update:</p>
            <ol className="text-sm text-muted-foreground list-decimal list-inside space-y-1">
              <li>Click the button above to open Supabase secrets page</li>
              <li>Find <code className="bg-background px-1 py-0.5 rounded">WHATSAPP_TEMPLATE_NAME</code></li>
              <li>Update its value to: <code className="bg-background px-1 py-0.5 rounded">{templateName}</code></li>
              <li>Find <code className="bg-background px-1 py-0.5 rounded">WHATSAPP_TEMPLATE_LANGUAGE</code></li>
              <li>Update its value to: <code className="bg-background px-1 py-0.5 rounded">{templateLanguage}</code></li>
              <li>Ensure your template is approved in Meta Business Manager</li>
            </ol>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
