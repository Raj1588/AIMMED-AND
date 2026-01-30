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
import { Plus, Pill, User, Edit, Calendar, Truck, Printer } from "lucide-react";
import { MedicineAutocomplete } from "@/components/MedicineAutocomplete";
// Medicine interface for API integration
interface Medicine {
  id: string;
  name: string;
  genericName: string;
  company: string;
  category: string;
  strength: string[];
  dosageForm: string;
  indication: string;
  commonDosages: string[];
  commonFrequencies: string[];
}
import { useTranslation } from 'react-i18next';
import { useKeyboardLanguage, useLocalizedFormatting } from "@/hooks/useLanguageSupport";

interface PrescriptionManagementProps {
  userProfile: any;
}

export const PrescriptionManagement = ({ userProfile }: PrescriptionManagementProps) => {
  const { t } = useTranslation();
  const { formatDate } = useLocalizedFormatting();
  useKeyboardLanguage();
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedPrescription, setSelectedPrescription] = useState<any>(null);
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);
  const [formData, setFormData] = useState({
    patient_id: "",
    medication_name: "",
    dosage: "",
    frequency: "",
    instructions: "",
    quantity: "",
    refills: "0",
    start_date: "",
    end_date: "",
    duration: "",
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchPrescriptions();
    fetchPatients();
  }, []);

  const fetchPrescriptions = async () => {
    try {
      const { data, error } = await supabase
        .from("prescriptions")
        .select(`
          *,
          patients!prescriptions_patient_id_fkey (first_name, last_name),
          profiles!prescriptions_doctor_id_fkey (full_name)
        `)
        .order("prescribed_date", { ascending: false });

      if (error) throw error;
      setPrescriptions(data || []);
    } catch (error) {
      console.error("Error fetching prescriptions:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch prescriptions",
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
      console.error("Error fetching patients:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const prescriptionData = {
        ...formData,
        doctor_id: userProfile.user_id,
        quantity: parseInt(formData.quantity) || null,
        refills: parseInt(formData.refills) || 0,
        start_date: formData.start_date || null,
        end_date: formData.end_date || null,
      };

      if (selectedPrescription) {
        const { error } = await supabase
          .from("prescriptions")
          .update(prescriptionData)
          .eq("id", selectedPrescription.id);

        if (error) throw error;
        toast({ title: "Prescription updated successfully" });
      } else {
        const { error } = await supabase
          .from("prescriptions")
          .insert([prescriptionData]);

        if (error) throw error;
        toast({ title: "Prescription created successfully" });
      }

      setIsDialogOpen(false);
      setSelectedPrescription(null);
      resetForm();
      fetchPrescriptions();
    } catch (error) {
      console.error("Error saving prescription:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save prescription",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      patient_id: "",
      medication_name: "",
      dosage: "",
      frequency: "",
      instructions: "",
      quantity: "",
      refills: "0",
      start_date: "",
      end_date: "",
      duration: "",
    });
    setSelectedMedicine(null);
  };

  const handleMedicineSelect = (medicine: Medicine | null) => {
    setSelectedMedicine(medicine);
    if (medicine) {
      // Auto-fill common dosages and frequencies if available
      if (medicine.commonDosages.length > 0 && !formData.dosage) {
        setFormData(prev => ({ ...prev, dosage: medicine.commonDosages[0] }));
      }
      if (medicine.commonFrequencies.length > 0 && !formData.frequency) {
        setFormData(prev => ({ ...prev, frequency: medicine.commonFrequencies[0] }));
      }
    }
  };

  const syncWithMedicalStore = async (prescriptionId: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('medical-store-sync', {
        body: { 
          prescriptionId: prescriptionId,
          action: 'create_order'
        }
      });

      if (error) throw error;

      toast({ 
        title: "Prescription synced with medical store",
        description: `Order ID: ${data.order_id}` 
      });
    } catch (error) {
      console.error("Error syncing with medical store:", error);
      toast({
        variant: "destructive",
        title: "Sync Failed",
        description: "Failed to sync prescription with medical store",
      });
    }
  };

  const handlePrintPrescription = async (prescription: any) => {
    try {
      // Fetch patient details
      const { data: patientData, error } = await supabase
        .from("patients")
        .select("*")
        .eq("id", prescription.patient_id)
        .single();

      if (error) throw error;

      if (patientData) {
        const printContent = `
          <html>
            <head>
              <title>Prescription - ${patientData.first_name} ${patientData.last_name}</title>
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
                .prescription-box { border: 2px solid #2c5aa0; padding: 20px; margin: 20px 0; border-radius: 8px; }
                @media print { body { margin: 0; } .page { page-break-after: always; } }
              </style>
            </head>
            <body>
              <div class="page">
                <div class="header">
                  <div class="aimmed-logo">AIMMED</div>
                  <h1 class="hospital-name">${userProfile?.hospital_name || 'Medical Center'}</h1>
                  <p class="report-title">Prescription - ${patientData.first_name} ${patientData.last_name}</p>
                  <p class="report-title">Generated on: ${new Date().toLocaleDateString()}</p>
                </div>
                
                <h2 class="section-title">Patient Information</h2>
                <div class="info-item"><span class="info-label">Name:</span> ${patientData.first_name} ${patientData.last_name}</div>
                <div class="info-item"><span class="info-label">Date of Birth:</span> ${patientData.date_of_birth ? new Date(patientData.date_of_birth).toLocaleDateString() : 'N/A'}</div>
                <div class="info-item"><span class="info-label">Gender:</span> ${patientData.gender || 'N/A'}</div>
                <div class="info-item"><span class="info-label">Patient Type:</span> ${patientData.patient_type}</div>
                
                <div class="prescription-box">
                  <h2 class="section-title">Prescription Details</h2>
                  <div class="info-item"><span class="info-label">Medication:</span> ${prescription.medication_name}</div>
                  <div class="info-item"><span class="info-label">Dosage:</span> ${prescription.dosage}</div>
                  <div class="info-item"><span class="info-label">Frequency:</span> ${prescription.frequency}</div>
                  <div class="info-item"><span class="info-label">Duration:</span> ${prescription.duration || 'As needed'}</div>
                  <div class="info-item"><span class="info-label">Start Date:</span> ${new Date(prescription.start_date).toLocaleDateString()}</div>
                  ${prescription.end_date ? `<div class="info-item"><span class="info-label">End Date:</span> ${new Date(prescription.end_date).toLocaleDateString()}</div>` : ''}
                  ${prescription.instructions ? `<div class="info-item"><span class="info-label">Instructions:</span> ${prescription.instructions}</div>` : ''}
                  <div class="info-item"><span class="info-label">Status:</span> ${prescription.status}</div>
                </div>
                
                <div style="margin-top: 30px; text-align: center; font-size: 12px; color: #666;">
                  This prescription was generated on ${new Date().toLocaleString()} by ${userProfile?.hospital_name || 'Medical Center'} using AIMMED System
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
      }
    } catch (error) {
      console.error("Error printing prescription:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to print prescription",
      });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-lg">
          <Pill className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Prescription Management
          </h1>
          <p className="text-gray-600">Smart prescription management with drug interactions</p>
        </div>
      </div>
      <div className="flex justify-between items-center">
        <div>
          <p className="text-gray-600">Create and manage patient prescriptions</p>
        </div>
        {userProfile?.role === "doctor" && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { resetForm(); setSelectedPrescription(null); }}>
                <Plus className="mr-2 h-4 w-4" />
                New Prescription
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {selectedPrescription ? "Edit Prescription" : "Create New Prescription"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 scrollable-form">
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
                  <Label htmlFor="medication_name">Medication Name</Label>
                  <MedicineAutocomplete
                    value={formData.medication_name}
                    onChange={handleMedicineSelect}
                    onMedicineNameChange={(name) => setFormData({ ...formData, medication_name: name })}
                    placeholder="Search from Indian medicine database..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="dosage">Dosage</Label>
                    <div className="space-y-2">
                      <Input
                        id="dosage"
                        value={formData.dosage}
                        onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
                        placeholder="e.g., 500mg"
                        required
                      />
                      {selectedMedicine && selectedMedicine.commonDosages.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {selectedMedicine.commonDosages.map((dosage, index) => (
                            <Button
                              key={index}
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-6 text-xs"
                              onClick={() => setFormData({ ...formData, dosage })}
                            >
                              {dosage}
                            </Button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="frequency">Frequency</Label>
                    <div className="space-y-2">
                      <Input
                        id="frequency"
                        value={formData.frequency}
                        onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                        placeholder="e.g., Twice daily"
                        required
                      />
                      {selectedMedicine && selectedMedicine.commonFrequencies.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {selectedMedicine.commonFrequencies.map((frequency, index) => (
                            <Button
                              key={index}
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-6 text-xs"
                              onClick={() => setFormData({ ...formData, frequency })}
                            >
                              {frequency}
                            </Button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="quantity">Quantity</Label>
                    <Input
                      id="quantity"
                      type="number"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      placeholder="e.g., 10"
                    />
                  </div>
                  <div>
                    <Label htmlFor="duration">Duration</Label>
                    <Input
                      id="duration"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      placeholder="e.g., 7 days"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="instructions">Instructions</Label>
                  <Textarea
                    id="instructions"
                    value={formData.instructions}
                    onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                    placeholder="Special instructions for taking the medication"
                    rows={3}
                  />
                </div>

                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isLoading}>
                    {selectedPrescription ? "Update" : "Create"} Prescription
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="grid gap-6">
        {prescriptions.map((prescription) => (
          <Card key={prescription.id} className="card-enhanced animate-scale-in hover-scale">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg flex items-center space-x-2">
                    <Pill className="h-5 w-5" />
                    <span>{prescription.medication_name}</span>
                  </CardTitle>
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mt-2">
                    <span>{prescription.patients?.first_name} {prescription.patients?.last_name}</span>
                    <span>Dr. {prescription.profiles?.full_name}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className={prescription.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                    {prescription.status}
                  </Badge>
                  {userProfile?.role === "doctor" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => syncWithMedicalStore(prescription.id)}
                      className="hover-scale"
                    >
                      <Truck className="h-4 w-4 mr-1" />
                      Sync to Store
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><span className="font-medium">Dosage:</span> {prescription.dosage}</div>
                  <div><span className="font-medium">Frequency:</span> {prescription.frequency}</div>
                </div>
                {prescription.instructions && (
                  <div className="text-sm">
                    <span className="font-medium">Instructions:</span>
                    <p className="text-gray-600 mt-1">{prescription.instructions}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};