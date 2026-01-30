import { useState, useEffect } from "react";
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
import { Plus, FileText, User, Edit, Calendar, Printer } from "lucide-react";
import { PrintablePatientCard } from "./PrintablePatientCard";
import { useTranslation } from 'react-i18next';
import { useKeyboardLanguage, useLocalizedFormatting } from "@/hooks/useLanguageSupport";

interface MedicalRecordsProps {
  userProfile: any;
}

export const MedicalRecords = ({ userProfile }: MedicalRecordsProps) => {
  const { t } = useTranslation();
  const { formatDate } = useLocalizedFormatting();
  useKeyboardLanguage();
  const [records, setRecords] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [formData, setFormData] = useState({
    patient_id: "",
    chief_complaint: "",
    diagnosis: "",
    treatment_plan: "",
    notes: "",
    follow_up_required: false,
    follow_up_date: "",
    follow_up_notes: "",
  });
  const { toast } = useToast();

  useEffect(() => {
    const selectedPatientId = sessionStorage.getItem('selectedPatientId');
    fetchRecords(selectedPatientId);
    fetchPatients();
    
    if (selectedPatientId) {
      setFormData(prev => ({ ...prev, patient_id: selectedPatientId }));
      // Clear the session storage after using it
      sessionStorage.removeItem('selectedPatientId');
    }
  }, []);

  const fetchRecords = async (patientId?: string | null) => {
    try {
      let query = supabase
        .from("medical_records")
        .select(`
          *,
          patients!medical_records_patient_id_fkey (first_name, last_name),
          profiles!medical_records_doctor_id_fkey (full_name)
        `);
      
      // If a specific patient is selected, filter by patient ID
      if (patientId) {
        query = query.eq('patient_id', patientId);
      }
      
      const { data, error } = await query.order("visit_date", { ascending: false });

      if (error) throw error;
      setRecords(data || []);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch medical records",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPatients = async () => {
    try {
      const { data, error } = await supabase
        .from("patients")
        .select("id, first_name, last_name")
        .eq("is_active", true);

      if (error) throw error;
      setPatients(data || []);
    } catch (error) {
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const recordData = {
        ...formData,
        doctor_id: userProfile.user_id,
        visit_date: new Date().toISOString(),
      };

      if (selectedRecord) {
        const { error } = await supabase
          .from("medical_records")
          .update(recordData)
          .eq("id", selectedRecord.id);

        if (error) throw error;
        toast({ title: "Medical record updated successfully" });
      } else {
        const { error } = await supabase
          .from("medical_records")
          .insert([recordData]);

        if (error) throw error;
        toast({ title: "Medical record created successfully" });
      }

      setIsDialogOpen(false);
      setSelectedRecord(null);
      resetForm();
      fetchRecords();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save medical record",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      patient_id: "",
      chief_complaint: "",
      diagnosis: "",
      treatment_plan: "",
      notes: "",
      follow_up_required: false,
      follow_up_date: "",
      follow_up_notes: "",
    });
  };

  const handleEdit = (record: any) => {
    setSelectedRecord(record);
    setFormData({
      patient_id: record.patient_id,
      chief_complaint: record.chief_complaint || "",
      diagnosis: record.diagnosis || "",
      treatment_plan: record.treatment_plan || "",
      notes: record.notes || "",
      follow_up_required: record.follow_up_required || false,
      follow_up_date: record.follow_up_date || "",
      follow_up_notes: record.follow_up_notes || "",
    });
    setIsDialogOpen(true);
  };

  const handlePrintRecord = async (record: any) => {
    try {
      // Fetch patient details and related data
      const [patientData, prescriptionsData, labResultsData] = await Promise.all([
        supabase.from("patients").select("*").eq("id", record.patient_id).single(),
        supabase.from("prescriptions").select("*").eq("patient_id", record.patient_id),
        supabase.from("lab_results").select("*").eq("patient_id", record.patient_id)
      ]);

      if (patientData.data) {
        // Create temporary print container
        const printContainer = document.createElement('div');
        printContainer.id = `temp-print-${record.id}`;
        printContainer.innerHTML = `
          <div id="printable-patient-${record.patient_id}">
            <!-- Content will be populated by PrintablePatientCard -->
          </div>
        `;
        document.body.appendChild(printContainer);
        
        // Create and render PrintablePatientCard
        const printCard = document.createElement('div');
        printCard.innerHTML = `
          <div style="display: none;">
            <!-- This would contain the PrintablePatientCard component -->
            <!-- For now, we'll use a simplified print function -->
          </div>
        `;
        
        // Generate print content
        const printContent = `
          <html>
            <head>
              <title>Medical Record - ${patientData.data.first_name} ${patientData.data.last_name}</title>
              <style>
                body { font-family: 'Times New Roman', serif; margin: 0; padding: 20px; line-height: 1.6; color: #333; }
                .page { min-height: 100vh; page-break-after: always; padding: 40px 30px; box-sizing: border-box; position: relative; }
                .header { 
                  position: relative;
                  text-align: center; 
                  border-bottom: 3px solid #2c5aa0; 
                  padding-bottom: 20px; 
                  margin-bottom: 30px; 
                }
                .hospital-name { 
                  font-size: 32px; 
                  font-weight: bold; 
                  color: #2c5aa0; 
                  margin: 0 0 10px 0;
                  letter-spacing: 2px;
                }
                .aimmed-logo {
                  position: absolute;
                  top: 0;
                  right: 0;
                  font-size: 14px;
                  font-weight: bold;
                  color: #666;
                  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                  -webkit-background-clip: text;
                  -webkit-text-fill-color: transparent;
                  background-clip: text;
                }
                .report-title { 
                  font-size: 18px; 
                  margin: 5px 0; 
                  color: #666;
                  font-weight: 500;
                }
                .section-title { font-size: 20px; font-weight: bold; color: #2c5aa0; border-bottom: 2px solid #2c5aa0; padding-bottom: 8px; margin-bottom: 20px; }
                .info-item { margin-bottom: 8px; }
                .info-label { font-weight: bold; color: #2c5aa0; }
                @media print { body { margin: 0; } .page { page-break-after: always; } }
              </style>
            </head>
            <body>
              <div class="page">
                <div class="header">
                  <div class="aimmed-logo">AIMMED</div>
                  <h1 class="hospital-name">${userProfile?.hospital_name || 'Medical Center'}</h1>
                  <p class="report-title">Medical Record - ${patientData.data.first_name} ${patientData.data.last_name}</p>
                  <p class="report-title">Generated on: ${new Date().toLocaleDateString()}</p>
                </div>
                
                <h2 class="section-title">Patient Information</h2>
                <div class="info-item"><span class="info-label">Name:</span> ${patientData.data.first_name} ${patientData.data.last_name}</div>
                <div class="info-item"><span class="info-label">Date of Birth:</span> ${patientData.data.date_of_birth ? new Date(patientData.data.date_of_birth).toLocaleDateString() : 'N/A'}</div>
                <div class="info-item"><span class="info-label">Gender:</span> ${patientData.data.gender || 'N/A'}</div>
                <div class="info-item"><span class="info-label">Patient Type:</span> ${patientData.data.patient_type}</div>
                
                <h2 class="section-title">Medical Record Details</h2>
                <div class="info-item"><span class="info-label">Visit Date:</span> ${new Date(record.visit_date).toLocaleDateString()}</div>
                <div class="info-item"><span class="info-label">Chief Complaint:</span> ${record.chief_complaint || 'N/A'}</div>
                <div class="info-item"><span class="info-label">Diagnosis:</span> ${record.diagnosis || 'N/A'}</div>
                <div class="info-item"><span class="info-label">Treatment Plan:</span> ${record.treatment_plan || 'N/A'}</div>
                ${record.notes ? `<div class="info-item"><span class="info-label">Notes:</span> ${record.notes}</div>` : ''}
                
                <div style="margin-top: 30px; text-align: center; font-size: 12px; color: #666;">
                  This record was generated on ${new Date().toLocaleString()} by ${userProfile?.hospital_name || 'Medical Center'} using AIMMED System
                </div>
              </div>
            </body>
          </html>
        `;
        
        const printWindow = window.open('', '_blank');
        if (printWindow) {
          printWindow.document.write(printContent);
          printWindow.document.close();
          printWindow.print();
          printWindow.close();
        }
        
        // Clean up
        document.body.removeChild(printContainer);
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to print medical record",
      });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-lg">
          <FileText className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Medical Records
          </h1>
          <p className="text-gray-600">Comprehensive patient medical history and records</p>
        </div>
      </div>
      <div className="flex justify-between items-center">
        <div>
        </div>
        {userProfile?.role === "doctor" && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { resetForm(); setSelectedRecord(null); }}>
                <Plus className="mr-2 h-4 w-4" />
                New Record
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {selectedRecord ? "Edit Medical Record" : "Create New Medical Record"}
                </DialogTitle>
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
                          {patient.first_name} {patient.last_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="chief_complaint">Chief Complaint</Label>
                  <Textarea
                    id="chief_complaint"
                    value={formData.chief_complaint}
                    onChange={(e) => setFormData({ ...formData, chief_complaint: e.target.value })}
                    placeholder="Patient's main concern or reason for visit"
                    rows={2}
                  />
                </div>

                <div>
                  <Label htmlFor="diagnosis">Diagnosis</Label>
                  <Textarea
                    id="diagnosis"
                    value={formData.diagnosis}
                    onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                    placeholder="Medical diagnosis"
                    rows={4}
                  />
                </div>

                <div>
                  <Label htmlFor="treatment_plan">Treatment Plan</Label>
                  <Textarea
                    id="treatment_plan"
                    value={formData.treatment_plan}
                    onChange={(e) => setFormData({ ...formData, treatment_plan: e.target.value })}
                    placeholder="Recommended treatment and care plan"
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="notes">Additional Notes</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Any additional observations or notes"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="follow_up_required"
                      checked={formData.follow_up_required}
                      onChange={(e) => setFormData({ ...formData, follow_up_required: e.target.checked })}
                    />
                    <Label htmlFor="follow_up_required">Follow-up Required</Label>
                  </div>
                  {formData.follow_up_required && (
                    <>
                      <div>
                        <Label htmlFor="follow_up_date">Follow-up Date</Label>
                        <Input
                          id="follow_up_date"
                          type="date"
                          value={formData.follow_up_date}
                          onChange={(e) => setFormData({ ...formData, follow_up_date: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="follow_up_notes">Follow-up Notes</Label>
                        <Input
                          id="follow_up_notes"
                          value={formData.follow_up_notes}
                          onChange={(e) => setFormData({ ...formData, follow_up_notes: e.target.value })}
                          placeholder="Follow-up instructions"
                        />
                      </div>
                    </>
                  )}
                </div>

                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isLoading}>
                    {selectedRecord ? "Update" : "Create"} Record
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="grid gap-6">
        {records.map((record) => (
          <Card key={record.id} className="card-enhanced animate-scale-in hover-scale border-l-4 border-l-blue-500">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg flex items-center space-x-2">
                    <FileText className="h-5 w-5" />
                    <span>
                      {record.patients?.first_name} {record.patients?.last_name}
                    </span>
                  </CardTitle>
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mt-2">
                    <span className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(record.visit_date).toLocaleDateString()}
                    </span>
                    <span className="flex items-center">
                      <User className="h-4 w-4 mr-1" />
                      Dr. {record.profiles?.full_name}
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {record.follow_up_required && (
                    <Badge variant="outline">Follow-up Required</Badge>
                  )}
                  {userProfile?.role === "doctor" && userProfile.user_id === record.doctor_id && (
                    <Button variant="outline" size="sm" onClick={() => handleEdit(record)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {record.chief_complaint && (
                  <div>
                    <span className="text-sm font-medium">Chief Complaint:</span>
                    <p className="text-sm text-gray-600 mt-1">{record.chief_complaint}</p>
                  </div>
                )}
                
                {record.diagnosis && (
                  <div>
                    <span className="text-sm font-medium">Diagnosis:</span>
                    <p className="text-sm text-gray-600 mt-1">{record.diagnosis}</p>
                  </div>
                )}


                {record.treatment_plan && (
                  <div>
                    <span className="text-sm font-medium">Treatment Plan:</span>
                    <p className="text-sm text-gray-600 mt-1">{record.treatment_plan}</p>
                  </div>
                )}

                {record.notes && (
                  <div>
                    <span className="text-sm font-medium">Notes:</span>
                    <p className="text-sm text-gray-600 mt-1">{record.notes}</p>
                  </div>
                )}

                {record.follow_up_required && record.follow_up_date && (
                  <div>
                    <span className="text-sm font-medium">Follow-up:</span>
                    <p className="text-sm text-gray-600 mt-1">
                      {new Date(record.follow_up_date).toLocaleDateString()}
                      {record.follow_up_notes && ` - ${record.follow_up_notes}`}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {records.length === 0 && !isLoading && (
        <div className="text-center py-8">
          <p className="text-gray-500">No medical records found</p>
        </div>
      )}
    </div>
  );
};