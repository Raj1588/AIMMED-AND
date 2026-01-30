import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { 
  FileText, 
  Plus, 
  Printer, 
  Calendar, 
  Stethoscope, 
  Trash2,
  Save
} from "lucide-react";
import { printDocument } from "@/utils/printUtils";

interface DischargeFormProps {
  patient: any;
  userProfile: any;
  isOpen: boolean;
  onClose: () => void;
  existingDischarge?: any;
}

export const DischargeForm = ({ 
  patient, 
  userProfile, 
  isOpen, 
  onClose,
  existingDischarge 
}: DischargeFormProps) => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [medicalRecords, setMedicalRecords] = useState<any[]>([]);

  const [formData, setFormData] = useState({
    admission_date: patient?.admission_date?.split('T')[0] || "",
    discharge_date: new Date().toISOString().split('T')[0],
    discharge_type: "regular",
    admission_diagnosis: patient?.diagnosis_at_admission || "",
    final_diagnosis: "",
    secondary_diagnoses: [] as string[],
    procedures_performed: [] as string[],
    treatment_summary: "",
  });

  const [newDiagnosis, setNewDiagnosis] = useState("");
  const [newProcedure, setNewProcedure] = useState("");

  useEffect(() => {
    if (isOpen && patient?.id) {
      fetchPatientData();
      if (existingDischarge) {
        populateExistingData();
      }
    }
  }, [isOpen, patient?.id, existingDischarge]);

  const fetchPatientData = async () => {
    try {
      const { data: recordsData } = await supabase
        .from("medical_records")
        .select("*")
        .eq("patient_id", patient.id)
        .order("visit_date", { ascending: false });

      setMedicalRecords(recordsData || []);

      // Auto-populate diagnosis from medical records
      if (recordsData && recordsData.length > 0) {
        const latestRecord = recordsData[0];
        setFormData(prev => ({
          ...prev,
          final_diagnosis: latestRecord.diagnosis || prev.admission_diagnosis,
          treatment_summary: latestRecord.treatment_plan || "",
        }));
      }
    } catch (error) {
      console.error("Error fetching patient data:", error);
    }
  };

  const populateExistingData = () => {
    if (existingDischarge) {
      setFormData({
        admission_date: existingDischarge.admission_date?.split('T')[0] || "",
        discharge_date: existingDischarge.discharge_date?.split('T')[0] || "",
        discharge_type: existingDischarge.discharge_type || "regular",
        admission_diagnosis: existingDischarge.admission_diagnosis || "",
        final_diagnosis: existingDischarge.final_diagnosis || "",
        secondary_diagnoses: existingDischarge.secondary_diagnoses || [],
        procedures_performed: existingDischarge.procedures_performed || [],
        treatment_summary: existingDischarge.treatment_summary || "",
      });
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const dischargeData = {
        patient_id: patient.id,
        doctor_id: userProfile?.user_id,
        admission_date: formData.admission_date,
        discharge_date: formData.discharge_date,
        discharge_type: formData.discharge_type,
        admission_diagnosis: formData.admission_diagnosis,
        final_diagnosis: formData.final_diagnosis,
        secondary_diagnoses: formData.secondary_diagnoses,
        procedures_performed: formData.procedures_performed,
        treatment_summary: formData.treatment_summary,
      };

      if (existingDischarge) {
        const { error } = await supabase
          .from("discharge_records")
          .update(dischargeData)
          .eq("id", existingDischarge.id);
        if (error) throw error;
        toast({ title: "Discharge record updated successfully" });
      } else {
        const { error } = await supabase
          .from("discharge_records")
          .insert([dischargeData]);
        if (error) throw error;

        // Update patient discharge date
        await supabase
          .from("patients")
          .update({ 
            discharge_date: formData.discharge_date,
            is_active: false 
          })
          .eq("id", patient.id);

        toast({ title: "Patient discharged successfully" });
      }

      onClose();
    } catch (error: any) {
      console.error("Error saving discharge:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to save discharge record",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const addDiagnosis = () => {
    if (newDiagnosis.trim()) {
      setFormData(prev => ({
        ...prev,
        secondary_diagnoses: [...prev.secondary_diagnoses, newDiagnosis.trim()],
      }));
      setNewDiagnosis("");
    }
  };

  const removeDiagnosis = (index: number) => {
    setFormData(prev => ({
      ...prev,
      secondary_diagnoses: prev.secondary_diagnoses.filter((_, i) => i !== index),
    }));
  };

  const addProcedure = () => {
    if (newProcedure.trim()) {
      setFormData(prev => ({
        ...prev,
        procedures_performed: [...prev.procedures_performed, newProcedure.trim()],
      }));
      setNewProcedure("");
    }
  };

  const removeProcedure = (index: number) => {
    setFormData(prev => ({
      ...prev,
      procedures_performed: prev.procedures_performed.filter((_, i) => i !== index),
    }));
  };

  const handlePrint = async () => {
    const hospitalName = userProfile?.hospital_name || 'Medical Center';
    
    const content = `
      <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 800px; margin: 0 auto;">
        <div style="text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 20px;">
          <h1 style="color: #1e40af; margin: 0;">DISCHARGE SUMMARY</h1>
          <h2 style="margin: 10px 0; font-weight: normal;">${hospitalName}</h2>
        </div>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px;">
          <div>
            <p><strong>Patient Name:</strong> ${patient.first_name} ${patient.last_name}</p>
            <p><strong>Age/Gender:</strong> ${patient.date_of_birth ? new Date().getFullYear() - new Date(patient.date_of_birth).getFullYear() : 'N/A'} / ${patient.gender || 'N/A'}</p>
            <p><strong>Blood Group:</strong> ${patient.blood_type || 'N/A'}</p>
          </div>
          <div>
            <p><strong>Room/Bed:</strong> ${patient.room_number || 'N/A'} / ${patient.bed_number || 'N/A'}</p>
            <p><strong>Admission Date:</strong> ${formData.admission_date ? new Date(formData.admission_date).toLocaleDateString() : 'N/A'}</p>
            <p><strong>Discharge Date:</strong> ${formData.discharge_date ? new Date(formData.discharge_date).toLocaleDateString() : 'N/A'}</p>
          </div>
        </div>

        <div style="margin-bottom: 20px;">
          <h3 style="background: #f3f4f6; padding: 8px; margin: 0;">DIAGNOSIS</h3>
          <p><strong>Admission Diagnosis:</strong> ${formData.admission_diagnosis || 'N/A'}</p>
          <p><strong>Final Diagnosis:</strong> ${formData.final_diagnosis || 'N/A'}</p>
          ${formData.secondary_diagnoses.length > 0 ? `<p><strong>Secondary Diagnoses:</strong> ${formData.secondary_diagnoses.join(', ')}</p>` : ''}
        </div>

        ${formData.procedures_performed.length > 0 ? `
        <div style="margin-bottom: 20px;">
          <h3 style="background: #f3f4f6; padding: 8px; margin: 0;">PROCEDURES PERFORMED</h3>
          <ul>
            ${formData.procedures_performed.map(p => `<li>${p}</li>`).join('')}
          </ul>
        </div>
        ` : ''}

        <div style="margin-bottom: 20px;">
          <h3 style="background: #f3f4f6; padding: 8px; margin: 0;">TREATMENT SUMMARY</h3>
          <p>${formData.treatment_summary || 'N/A'}</p>
        </div>

        <div style="margin-top: 60px; text-align: right;">
          <p><strong>Attending Physician</strong></p>
          <p>${userProfile?.full_name || 'Doctor'}</p>
          <p>${userProfile?.specialization || ''}</p>
        </div>

        <div style="margin-top: 40px; text-align: center; font-size: 12px; color: #666;">
          <p>This is a computer-generated discharge summary.</p>
          <p>Generated on: ${new Date().toLocaleString()}</p>
        </div>
      </div>
    `;

    printDocument({
      title: `Discharge_Summary_${patient.first_name}_${patient.last_name}`,
      content,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Discharge Summary - {patient?.first_name} {patient?.last_name}
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-150px)] pr-4">
          <div className="space-y-4">
            {/* Discharge Details */}
            <Card>
              <CardHeader className="py-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Discharge Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <Label>Admission Date</Label>
                    <Input
                      type="date"
                      value={formData.admission_date}
                      onChange={(e) => setFormData(prev => ({ ...prev, admission_date: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label>Discharge Date</Label>
                    <Input
                      type="date"
                      value={formData.discharge_date}
                      onChange={(e) => setFormData(prev => ({ ...prev, discharge_date: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label>Discharge Type</Label>
                    <Select
                      value={formData.discharge_type}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, discharge_type: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="regular">Regular</SelectItem>
                        <SelectItem value="against_medical_advice">Against Medical Advice</SelectItem>
                        <SelectItem value="transfer">Transfer</SelectItem>
                        <SelectItem value="deceased">Deceased</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Diagnosis Section */}
            <Card>
              <CardHeader className="py-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Stethoscope className="h-4 w-4" />
                  Diagnosis & Treatment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label>Admission Diagnosis</Label>
                    <Textarea
                      value={formData.admission_diagnosis}
                      onChange={(e) => setFormData(prev => ({ ...prev, admission_diagnosis: e.target.value }))}
                      rows={2}
                    />
                  </div>
                  <div>
                    <Label>Final Diagnosis</Label>
                    <Textarea
                      value={formData.final_diagnosis}
                      onChange={(e) => setFormData(prev => ({ ...prev, final_diagnosis: e.target.value }))}
                      rows={2}
                    />
                  </div>
                </div>

                <div>
                  <Label>Secondary Diagnoses</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      value={newDiagnosis}
                      onChange={(e) => setNewDiagnosis(e.target.value)}
                      placeholder="Add secondary diagnosis"
                      onKeyPress={(e) => e.key === 'Enter' && addDiagnosis()}
                    />
                    <Button type="button" size="sm" onClick={addDiagnosis}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.secondary_diagnoses.map((d, i) => (
                      <Badge key={i} variant="secondary" className="flex items-center gap-1">
                        {d}
                        <Trash2 className="h-3 w-3 cursor-pointer" onClick={() => removeDiagnosis(i)} />
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>Procedures Performed</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      value={newProcedure}
                      onChange={(e) => setNewProcedure(e.target.value)}
                      placeholder="Add procedure"
                      onKeyPress={(e) => e.key === 'Enter' && addProcedure()}
                    />
                    <Button type="button" size="sm" onClick={addProcedure}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.procedures_performed.map((p, i) => (
                      <Badge key={i} variant="outline" className="flex items-center gap-1">
                        {p}
                        <Trash2 className="h-3 w-3 cursor-pointer" onClick={() => removeProcedure(i)} />
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>Treatment Summary</Label>
                  <Textarea
                    value={formData.treatment_summary}
                    onChange={(e) => setFormData(prev => ({ ...prev, treatment_summary: e.target.value }))}
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </ScrollArea>

        <div className="flex justify-between pt-4 border-t">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
          <div className="space-x-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={isLoading}>
              <Save className="h-4 w-4 mr-2" />
              {existingDischarge ? "Update" : "Save & Discharge"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
