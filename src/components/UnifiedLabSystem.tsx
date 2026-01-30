import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Plus, TestTube, User, Calendar, Download, Eye, Upload, Bell } from "lucide-react";
import { DocumentViewer } from "@/components/DocumentViewer";

interface UnifiedLabSystemProps {
  userProfile: any;
}

export const UnifiedLabSystem = ({ userProfile }: UnifiedLabSystemProps) => {
  const [requests, setRequests] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [labTechnicians, setLabTechnicians] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [showDocumentViewer, setShowDocumentViewer] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<{ filePath: string; fileName: string } | null>(null);
  const [formData, setFormData] = useState({
    patient_id: "",
    test_name: "",
    priority: "routine",
    notes: "",
    lab_name: "",
    lab_technician_id: "",
  });
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const { toast } = useToast();

  // Debounce timer ref
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  const debouncedFetchRequests = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      fetchRequests();
    }, 500);
  }, []);

  useEffect(() => {
    fetchRequests();
    fetchPatients();
    fetchLabTechnicians();

    // Single channel for lab data with debounced refresh
    const labRequestsChannel = supabase
      .channel('lab-requests-updates')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'lab_requests'
      }, (payload: any) => {
        debouncedFetchRequests();
        
        // Show toast notification for new requests if user is lab technician
        if (payload.eventType === 'INSERT' && userProfile?.role === 'lab_technician') {
          toast({
            title: "New Lab Request",
            description: `New request for ${payload.new?.test_name || 'unknown test'}`,
          });
        }
        
        // Show toast notification for completed results if user is doctor
        if (payload.eventType === 'UPDATE' && payload.new?.status === 'completed' && 
            payload.old?.status !== 'completed' && userProfile?.role === 'doctor') {
          toast({
            title: "Lab Result Ready",
            description: `Results uploaded for ${payload.new?.test_name || 'unknown test'}`,
          });
        }
      })
      .subscribe();

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      supabase.removeChannel(labRequestsChannel);
    };
  }, [debouncedFetchRequests, userProfile?.role, toast]);

  const fetchRequests = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      // Fetch from lab_requests table with role-specific patient data
      let query;
      
      if (userProfile?.role === 'lab_technician') {
        // Lab technicians only get patient names (first_name, last_name)
        query = supabase
          .from("lab_requests")
          .select(`
            *,
            patients!lab_requests_patient_id_fkey(first_name, last_name)
          `);
      } else {
        // Doctors and admins get full patient info
        query = supabase
          .from("lab_requests")
          .select(`
            *,
            patients!lab_requests_patient_id_fkey(first_name, last_name, patient_type)
          `);
      }

      const { data, error } = await query.order("created_at", { ascending: false });

      if (error) throw error;
      setRequests(data || []);
    } catch (error) {
      console.error("Error fetching lab requests:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch lab requests",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPatients = async () => {
    try {
      // Lab technicians shouldn't fetch patient data as they can't create requests
      if (userProfile?.role === 'lab_technician') {
        setPatients([]);
        return;
      }

      const { data, error } = await supabase
        .from("patients")
        .select("id, first_name, last_name, patient_type")
        .eq("is_active", true);

      if (error) throw error;
      setPatients(data || []);
    } catch (error) {
      console.error("Error fetching patients:", error);
    }
  };

  const fetchLabTechnicians = async () => {
  try {
    const { data, error } = await (supabase as any)
      .rpc('get_user_directory', { _role: 'lab_technician', _only_active: true });

      if (error) throw error;
      setLabTechnicians((data as any[]) || []);
    } catch (error) {
      console.error("Error fetching lab technicians:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (!formData.patient_id || !formData.test_name || !formData.lab_name) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Please select patient, test and laboratory",
        });
        return;
      }

      // Auto-assign a lab technician if none selected based on lab_name
      let assignedTechId: string | null = formData.lab_technician_id || null;
      if (!assignedTechId && formData.lab_name) {
        const { data: availableTechs, error: techError } = await (supabase as any)
          .rpc('get_available_lab_technicians', { lab_name_param: formData.lab_name });
        if (techError) throw techError;
        assignedTechId = availableTechs && availableTechs.length > 0 ? availableTechs[0].technician_id : null;
      }

      const requestData = {
        patient_id: formData.patient_id,
        doctor_id: userProfile?.user_id,
        test_name: formData.test_name,
        lab_name: formData.lab_name,
        priority: formData.priority,
        notes: formData.notes || null,
        assigned_technician_id: assignedTechId,
        status: 'requested',
        requested_date: new Date().toISOString().split('T')[0],
      };

      const { error } = await supabase
        .from("lab_requests")
        .insert([requestData]);

      if (error) throw error;
      
      toast({ title: "Lab request sent successfully" });
      setIsDialogOpen(false);
      resetForm();
      fetchRequests();
    } catch (error) {
      console.error("Error creating lab request:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to create lab request",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile || !selectedRequest) return;

    // Validate file type and size
    const allowedTypes = ['pdf', 'jpg', 'jpeg', 'png'];
    const fileExt = uploadFile.name.split('.').pop()?.toLowerCase();
    
    if (!fileExt || !allowedTypes.includes(fileExt)) {
      toast({
        variant: "destructive",
        title: "Invalid File Type",
        description: "Only PDF, JPG, JPEG, and PNG files are allowed",
      });
      return;
    }

    if (uploadFile.size > 10 * 1024 * 1024) { // 10MB limit
      toast({
        variant: "destructive",
        title: "File Too Large",
        description: "File size must be less than 10MB",
      });
      return;
    }

    setIsLoading(true);
    try {
      const fileName = `lab_result_${selectedRequest.id}_${Date.now()}.${fileExt}`;
      const filePath = `lab-results/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('medical-documents')
        .upload(filePath, uploadFile);

      if (uploadError) throw uploadError;

      const { error: updateError } = await supabase
        .from("lab_requests")
        .update({
          status: 'completed',
          result_file_path: filePath,
          result_uploaded_at: new Date().toISOString(),
          uploaded_by: userProfile?.user_id
        })
        .eq("id", selectedRequest.id);

      if (updateError) throw updateError;

      toast({ title: "Lab result uploaded successfully" });
      setUploadDialogOpen(false);
      setSelectedRequest(null);
      setUploadFile(null);
      fetchRequests();
    } catch (error) {
      console.error("Error uploading lab result:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to upload lab result",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      patient_id: "",
      test_name: "",
      priority: "routine",
      notes: "",
      lab_name: "",
      lab_technician_id: "",
    });
  };

  const viewDocument = (filePath: string, fileName: string) => {
    setSelectedDocument({ filePath, fileName });
    setShowDocumentViewer(true);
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
      console.error("Error downloading file:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to download file",
      });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-lg">
          <TestTube className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            {userProfile?.role === 'lab_technician' ? 'Lab Requests & Results' : 'Lab Management'}
          </h1>
          <p className="text-gray-600">
            {userProfile?.role === 'lab_technician' 
              ? 'View and process lab requests from doctors' 
              : 'Unified lab request and result management system'
            }
          </p>
        </div>
      </div>
      
      <div className="flex justify-between items-center">
        <div></div>
        {(userProfile?.role === "doctor" || userProfile?.role === "admin") && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { resetForm(); }} className="gradient-primary hover-scale animate-bounce-gentle">
                <Plus className="mr-2 h-4 w-4" />
                New Lab Request
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Lab Request</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="patient_id">Patient</Label>
                  <Select value={formData.patient_id} onValueChange={(value) => setFormData({ ...formData, patient_id: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select patient" />
                    </SelectTrigger>
                    <SelectContent>
                      {patients.map((patient) => (
                        <SelectItem key={patient.id} value={patient.id}>
                          {patient.first_name} {patient.last_name} ({patient.patient_type})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="test_name">Test Name</Label>
                  <Input
                    id="test_name"
                    value={formData.test_name}
                    onChange={(e) => setFormData({ ...formData, test_name: e.target.value })}
                    placeholder="e.g., Complete Blood Count, X-Ray Chest"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="lab_name">Laboratory</Label>
                  <Select value={formData.lab_name} onValueChange={(value) => setFormData({ ...formData, lab_name: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select laboratory" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Central Lab">Central Lab</SelectItem>
                      <SelectItem value="Pathology Lab">Pathology Lab</SelectItem>
                      <SelectItem value="Microbiology Lab">Microbiology Lab</SelectItem>
                      <SelectItem value="Biochemistry Lab">Biochemistry Lab</SelectItem>
                      <SelectItem value="Hematology Lab">Hematology Lab</SelectItem>
                      <SelectItem value="Radiology Lab">Radiology Lab</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="lab_technician_id">Lab Technician</Label>
                  <Select value={formData.lab_technician_id} onValueChange={(value) => setFormData({ ...formData, lab_technician_id: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select lab technician" />
                    </SelectTrigger>
                    <SelectContent>
                      {labTechnicians.map((tech) => (
                        <SelectItem key={tech.user_id} value={tech.user_id}>
                          {tech.full_name || tech.username} ({tech.lab_name})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="priority">Priority</Label>
                    <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="routine">Routine</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                      <SelectItem value="stat">STAT</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Additional instructions or notes"
                    rows={3}
                  />
                </div>

                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isLoading}>
                    Submit Request
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="grid gap-6">
        {requests.length === 0 ? (
          <Card className="card-enhanced glass-effect">
            <CardContent className="text-center py-8">
              <TestTube className="h-12 w-12 mx-auto text-primary mb-4 animate-bounce-gentle" />
              <h3 className="text-lg font-medium text-foreground mb-2">
                {userProfile?.role === 'lab_technician' ? 'No Lab Requests Assigned' : 'No Lab Requests'}
              </h3>
              <p className="text-muted-foreground">
                {userProfile?.role === 'lab_technician' 
                  ? 'No lab requests have been assigned to your laboratory yet.'
                  : 'No lab requests have been created yet.'
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          requests.map((request) => (
            <Card key={request.id} className="card-enhanced animate-scale-in hover:shadow-xl transition-all duration-300 hover:scale-[1.02] border-l-4 border-l-primary hover:border-l-accent">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg flex items-center space-x-2">
                      <TestTube className="h-5 w-5 text-primary" />
                      <span>{request.test_name}</span>
                    </CardTitle>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground mt-2">
                       <span className="flex items-center">
                          <User className="h-4 w-4 mr-1" />
                          {request.patients ? `${request.patients.first_name} ${request.patients.last_name}` : 'Unknown Patient'}
                        </span>
                      <span className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {new Date(request.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                <div className="flex items-center space-x-2">
                   <Badge 
                      className={
                        request.status === 'completed' ? 'bg-success text-success-foreground' : 
                        request.status === 'requested' ? 'bg-warning text-warning-foreground' : 
                        request.status === 'processing' ? 'bg-info text-info-foreground' : 'bg-muted text-muted-foreground'
                      }
                  >
                    {request.status}
                  </Badge>
                  {(request.results?.priority === 'urgent' || request.priority === 'urgent') && (
                    <Badge variant="destructive">Urgent</Badge>
                  )}
                  {(request.results?.priority === 'stat' || request.priority === 'stat') && (
                    <Badge variant="destructive">STAT</Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                 <div>
                  <span className="text-sm font-medium">Laboratory:</span>
                  <p className="text-sm text-muted-foreground mt-1">{request.lab_name}</p>
                </div>
                
{request.notes && (
                  <div>
                    <span className="text-sm font-medium">Notes:</span>
                    <p className="text-sm text-muted-foreground mt-1">{request.notes}</p>
                  </div>
                )}

                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">
                    Requested on: {new Date(request.created_at).toLocaleString()}
                  </span>
                  
                  <div className="flex space-x-2">
                    {request.status === 'requested' && (userProfile?.role === 'lab_technician' || userProfile?.role === 'admin') && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-success text-success hover:bg-success hover:text-success-foreground hover:scale-105 transition-all duration-200"
                        onClick={() => {
                          setSelectedRequest(request);
                          setUploadDialogOpen(true);
                        }}
                      >
                        <Upload className="h-4 w-4 mr-1" />
                        Upload Result
                      </Button>
                    )}
                    
                    {request.status === 'completed' && request.result_file_path && (
                      <>
                         <Button
                           variant="outline"
                           size="sm"
                           onClick={() => viewDocument(request.result_file_path, `${request.test_name}_result_${request.patients?.first_name}_${request.patients?.last_name}.${request.result_file_path.split('.').pop()}`)}
                           className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 hover:scale-105 transition-all duration-200"
                         >
                           <Eye className="h-4 w-4 mr-1" />
                           View
                         </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => downloadFile(request.result_file_path)}
                          className="text-purple-600 hover:text-purple-700 hover:bg-purple-50 hover:scale-105 transition-all duration-200"
                        >
                          <Download className="h-4 w-4 mr-1" />
                          Download
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          ))
        )}
      </div>

      {/* Upload Result Dialog */}
      <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Lab Result</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleFileUpload} className="space-y-4">
            <div>
              <Label htmlFor="result_file">Lab Result File (PDF)</Label>
              <Input
                id="result_file"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                required
              />
              <p className="text-sm text-muted-foreground mt-1">
                Upload the lab result as PDF, JPG, JPEG, or PNG file (Max 10MB)
              </p>
            </div>

            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={() => setUploadDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading || !uploadFile}>
                Upload Result
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {requests.length === 0 && !isLoading && (
        <div className="text-center py-8">
          <p className="text-gray-500">No lab requests found</p>
        </div>
      )}

      {/* Document Viewer */}
      {selectedDocument && (
        <DocumentViewer
          isOpen={showDocumentViewer}
          onClose={() => {
            setShowDocumentViewer(false);
            setSelectedDocument(null);
          }}
          filePath={selectedDocument.filePath}
          fileName={selectedDocument.fileName}
          title="Lab Result Document"
        />
      )}
    </div>
  );
};