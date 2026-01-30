import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Plus, TestTube, Upload, Calendar, Building, AlertTriangle } from "lucide-react";

interface LabCommunicationsProps {
  userProfile: any;
}

export const LabCommunications = ({ userProfile }: LabCommunicationsProps) => {
  const [labCommunications, setLabCommunications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    patient_external_id: "",
    lab_name: "",
    lab_contact_email: "",
    lab_contact_phone: "",
    test_name: "",
    test_date: "",
    results: "",
    reference_ranges: "",
    abnormal_flags: "",
    notes: "",
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchLabCommunications();
  }, []);

  const fetchLabCommunications = async () => {
    try {
      const { data, error } = await supabase
        .from("lab_communications")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setLabCommunications(data || []);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch lab communications",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const labData = {
        ...formData,
        results: JSON.parse(formData.results || "{}"),
        reference_ranges: formData.reference_ranges ? JSON.parse(formData.reference_ranges) : null,
        abnormal_flags: formData.abnormal_flags ? formData.abnormal_flags.split(',').map(s => s.trim()) : [],
        test_date: formData.test_date,
      };

      const { error } = await supabase
        .from("lab_communications")
        .insert([labData]);

      if (error) throw error;
      
      toast({ title: "Lab result uploaded successfully" });
      setIsDialogOpen(false);
      resetForm();
      fetchLabCommunications();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to upload lab result. Please check the JSON format.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      patient_external_id: "",
      lab_name: "",
      lab_contact_email: "",
      lab_contact_phone: "",
      test_name: "",
      test_date: "",
      results: "",
      reference_ranges: "",
      abnormal_flags: "",
      notes: "",
    });
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      const { error } = await supabase
        .from("lab_communications")
        .update({ status })
        .eq("id", id);

      if (error) throw error;
      
      toast({ title: `Status updated to ${status}` });
      fetchLabCommunications();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update status",
      });
    }
  };

  const viewFile = (filePath: string) => {
    try {
      // Create a URL for viewing the file
      const { data } = supabase.storage
        .from('medical-documents')
        .getPublicUrl(filePath);

      window.open(data.publicUrl, '_blank');
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to view file",
      });
    }
  };

  const downloadFile = async (filePath: string) => {
    try {
      const { data, error } = await supabase.storage
        .from('medical-documents')
        .download(filePath);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = filePath.split('/').pop() || 'lab-result';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to download file",
      });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Lab Communications</h1>
          <p className="text-gray-600">External lab results upload and management system</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { resetForm(); }}>
              <Plus className="mr-2 h-4 w-4" />
              Upload Lab Result
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Upload Lab Result</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="patient_external_id">Patient External ID</Label>
                  <Input
                    id="patient_external_id"
                    value={formData.patient_external_id}
                    onChange={(e) => setFormData({ ...formData, patient_external_id: e.target.value })}
                    placeholder="External patient identifier"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="lab_name">Lab Name</Label>
                  <Input
                    id="lab_name"
                    value={formData.lab_name}
                    onChange={(e) => setFormData({ ...formData, lab_name: e.target.value })}
                    placeholder="Laboratory name"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="lab_contact_email">Lab Contact Email</Label>
                  <Input
                    id="lab_contact_email"
                    type="email"
                    value={formData.lab_contact_email}
                    onChange={(e) => setFormData({ ...formData, lab_contact_email: e.target.value })}
                    placeholder="lab@example.com"
                  />
                </div>
                <div>
                  <Label htmlFor="lab_contact_phone">Lab Contact Phone</Label>
                  <Input
                    id="lab_contact_phone"
                    value={formData.lab_contact_phone}
                    onChange={(e) => setFormData({ ...formData, lab_contact_phone: e.target.value })}
                    placeholder="+1234567890"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="test_name">Test Name</Label>
                  <Input
                    id="test_name"
                    value={formData.test_name}
                    onChange={(e) => setFormData({ ...formData, test_name: e.target.value })}
                    placeholder="Blood glucose test"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="test_date">Test Date</Label>
                  <Input
                    id="test_date"
                    type="date"
                    value={formData.test_date}
                    onChange={(e) => setFormData({ ...formData, test_date: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="results">Test Results (JSON format)</Label>
                <Textarea
                  id="results"
                  value={formData.results}
                  onChange={(e) => setFormData({ ...formData, results: e.target.value })}
                  placeholder='{"glucose": "95 mg/dL", "cholesterol": "180 mg/dL", "hemoglobin": "14.2 g/dL"}'
                  rows={4}
                  required
                />
              </div>

              <div>
                <Label htmlFor="reference_ranges">Reference Ranges (JSON format)</Label>
                <Textarea
                  id="reference_ranges"
                  value={formData.reference_ranges}
                  onChange={(e) => setFormData({ ...formData, reference_ranges: e.target.value })}
                  placeholder='{"glucose": "70-100 mg/dL", "cholesterol": "<200 mg/dL"}'
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="abnormal_flags">Abnormal Flags (comma-separated)</Label>
                <Input
                  id="abnormal_flags"
                  value={formData.abnormal_flags}
                  onChange={(e) => setFormData({ ...formData, abnormal_flags: e.target.value })}
                  placeholder="High glucose, Low hemoglobin"
                />
              </div>

              <div>
                <Label htmlFor="notes">Additional Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Any additional observations or notes"
                  rows={2}
                />
              </div>

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoading}>
                  Upload Result
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Lab Communications List */}
      <div className="grid gap-6">
        {labCommunications.map((comm) => (
          <Card key={comm.id} className="hover-scale">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg flex items-center space-x-2">
                    <TestTube className="h-5 w-5" />
                    <span>{comm.test_name}</span>
                  </CardTitle>
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mt-2">
                    <span className="flex items-center">
                      <Upload className="h-4 w-4 mr-1" />
                      Patient ID: {comm.patient_external_id}
                    </span>
                    <span className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(comm.test_date).toLocaleDateString()}
                    </span>
                    <span className="flex items-center">
                      <Building className="h-4 w-4 mr-1" />
                      {comm.lab_name}
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge 
                    variant={
                      comm.status === 'reviewed' ? 'default' : 
                      comm.status === 'uploaded' ? 'secondary' : 'outline'
                    }
                  >
                    {comm.status}
                  </Badge>
                  {userProfile?.role === 'doctor' && comm.status !== 'reviewed' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateStatus(comm.id, 'reviewed')}
                      className="hover-scale"
                    >
                      Mark Reviewed
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {comm.lab_contact_email && (
                  <div className="text-sm">
                    <span className="font-medium">Lab Contact:</span> {comm.lab_contact_email}
                    {comm.lab_contact_phone && ` | ${comm.lab_contact_phone}`}
                  </div>
                )}
                
                {comm.results && (
                  <div>
                    <span className="text-sm font-medium">Results:</span>
                    <div className="mt-1 p-3 bg-gray-50 rounded text-sm">
                      {Object.entries(comm.results).map(([key, value]: [string, any]) => (
                        <div key={key} className="flex justify-between">
                          <span className="capitalize">{key.replace('_', ' ')}:</span>
                          <span className="font-medium">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {comm.reference_ranges && (
                  <div>
                    <span className="text-sm font-medium">Reference Ranges:</span>
                    <div className="mt-1 p-3 bg-blue-50 rounded text-sm">
                      {Object.entries(comm.reference_ranges).map(([key, value]: [string, any]) => (
                        <div key={key} className="flex justify-between">
                          <span className="capitalize">{key.replace('_', ' ')}:</span>
                          <span className="text-blue-700">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {comm.abnormal_flags && comm.abnormal_flags.length > 0 && (
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                    <span className="text-sm font-medium text-red-600">Abnormal Values:</span>
                    <div className="flex flex-wrap gap-1">
                      {comm.abnormal_flags.map((flag: string, index: number) => (
                        <Badge key={index} variant="destructive" className="text-xs">
                          {flag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {comm.notes && (
                  <div>
                    <span className="text-sm font-medium">Notes:</span>
                    <p className="text-sm text-gray-600 mt-1">{comm.notes}</p>
                  </div>
                )}

                <div className="text-xs text-gray-500">
                  Uploaded: {new Date(comm.created_at).toLocaleString()}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {labCommunications.length === 0 && !isLoading && (
        <div className="text-center py-8">
          <TestTube className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No lab communications found</p>
          <p className="text-sm text-gray-400 mt-2">
            External labs can upload results here for doctor review
          </p>
        </div>
      )}
    </div>
  );
};