import { useState, useEffect, useCallback } from "react";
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
import { Plus, Search, Edit, Eye, Printer, User, FileOutput } from "lucide-react";
import { PatientDetailsView } from "./PatientDetailsView";
import { DischargeForm } from "./DischargeForm";
import { useTranslation } from 'react-i18next';
import { useKeyboardLanguage, useLocalizedFormatting } from "@/hooks/useLanguageSupport";
import { printDocument } from "@/utils/printUtils";

interface PatientManagementProps {
  userProfile: any;
  patientType?: 'IPD' | 'OPD';
}

export const PatientManagement = ({ userProfile, patientType = 'OPD' }: PatientManagementProps) => {
  const { t } = useTranslation();
  const { formatCurrency, formatDate } = useLocalizedFormatting();
  useKeyboardLanguage();
  const [patients, setPatients] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [viewingPatient, setViewingPatient] = useState<string | null>(null);
  const [dischargePatient, setDischargePatient] = useState<any>(null);
  const [isDischargeOpen, setIsDischargeOpen] = useState(false);
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    date_of_birth: "",
    gender: "",
    phone: "",
    email: "",
    address: {
      street: "",
      city: "",
      state: "",
      zip: "",
    },
    emergency_contact_name: "",
    emergency_contact_phone: "",
    emergency_contact_relationship: "",
    blood_type: "",
    allergies: "",
    medical_conditions: "",
    medications: "",
    insurance_provider: "",
    insurance_policy_number: "",
    notes: "",
    patient_type: patientType,
    // IPD specific fields
    admission_date: "",
    room_number: "",
    bed_number: "",
    diagnosis_at_admission: "",
    treatment_cost: "",
    payment_status: "pending",
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchPatients();
  }, [patientType]);

  const fetchPatients = async () => {
    try {
      const { data, error } = await supabase
        .from("patients")
        .select("*")
        .eq("is_active", true)
        .eq("patient_type", patientType)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setPatients(data || []);
    } catch (error) {
      toast({
        variant: "destructive",
        title: t('error'),
        description: t('failed_to_fetch'),
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Removed duplicate email/phone checks to allow multiple patients with same contact info

      const patientData = {
        ...formData,
        allergies: formData.allergies ? formData.allergies.split(',').map(s => s.trim()) : [],
        medical_conditions: formData.medical_conditions ? formData.medical_conditions.split(',').map(s => s.trim()) : [],
        medications: formData.medications ? formData.medications.split(',').map(s => s.trim()) : [],
        created_by: userProfile?.user_id,
        treatment_cost: formData.treatment_cost ? parseFloat(formData.treatment_cost) : null,
        admission_date: formData.admission_date || null,
      };

      if (selectedPatient) {
        const { error } = await supabase
          .from("patients")
          .update(patientData)
          .eq("id", selectedPatient.id);

        if (error) throw error;
        toast({ title: "Patient updated successfully" });
      } else {
        const { error } = await supabase
          .from("patients")
          .insert([patientData]);

        if (error) throw error;
        toast({ title: "Patient created successfully" });
      }

      setIsDialogOpen(false);
      setSelectedPatient(null);
      resetForm();
      fetchPatients();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save patient",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      first_name: "",
      last_name: "",
      date_of_birth: "",
      gender: "",
      phone: "",
      email: "",
      address: {
        street: "",
        city: "",
        state: "",
        zip: "",
      },
      emergency_contact_name: "",
      emergency_contact_phone: "",
      emergency_contact_relationship: "",
      blood_type: "",
      allergies: "",
      medical_conditions: "",
      medications: "",
      insurance_provider: "",
      insurance_policy_number: "",
      notes: "",
      patient_type: patientType,
      admission_date: "",
      room_number: "",
      bed_number: "",
      diagnosis_at_admission: "",
      treatment_cost: "",
      payment_status: "pending",
    });
  };

  const handleEdit = (patient: any) => {
    setSelectedPatient(patient);
    setFormData({
      ...patient,
      allergies: patient.allergies?.join(', ') || "",
      medical_conditions: patient.medical_conditions?.join(', ') || "",
      medications: patient.medications?.join(', ') || "",
      address: patient.address || {
        street: "",
        city: "",
        state: "",
        zip: "",
      },
      treatment_cost: patient.treatment_cost?.toString() || "",
      admission_date: patient.admission_date ? patient.admission_date.split('T')[0] : "",
    });
    setIsDialogOpen(true);
  };

  const generatePatientPrintContent = useCallback((
    patient: any,
    medicalRecordsData: any[],
    prescriptionsData: any[],
    labResultsData: any[]
  ): string => {
    const hospitalName = userProfile?.hospital_name || 'Medical Center';
    const currentDate = new Date().toLocaleDateString();
    const currentDateTime = new Date().toLocaleString();

    let content = `
      <div class="page">
        <div class="header">
          <div class="aimmed-logo">AIMMED</div>
          <h1 class="hospital-name">${hospitalName}</h1>
          <p class="report-title">Comprehensive Medical Report</p>
          <p class="report-title">Generated on: ${currentDate}</p>
        </div>
        
        <div class="patient-info">
          <h2 class="section-title">Patient Information</h2>
          <div class="info-grid">
            <div>
              <div class="info-item">
                <span class="info-label">Name:</span>
                <span class="info-value">${patient.first_name} ${patient.last_name}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Date of Birth:</span>
                <span class="info-value">${patient.date_of_birth ? new Date(patient.date_of_birth).toLocaleDateString() : 'N/A'}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Gender:</span>
                <span class="info-value">${patient.gender || 'N/A'}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Blood Type:</span>
                <span class="info-value">${patient.blood_type || 'N/A'}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Phone:</span>
                <span class="info-value">${patient.phone || 'N/A'}</span>
              </div>
            </div>
            <div>
              <div class="info-item">
                <span class="info-label">Email:</span>
                <span class="info-value">${patient.email || 'N/A'}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Patient Type:</span>
                <span class="badge">${patient.patient_type}</span>
              </div>
              ${patient.patient_type === 'IPD' ? `
                <div class="info-item">
                  <span class="info-label">Room:</span>
                  <span class="info-value">${patient.room_number || 'N/A'}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Bed:</span>
                  <span class="info-value">${patient.bed_number || 'N/A'}</span>
                </div>
              ` : ''}
            </div>
          </div>
          
          ${patient.allergies && patient.allergies.length > 0 ? `
            <div class="alert-box">
              <strong>⚠️ Allergies:</strong> ${patient.allergies.join(', ')}
            </div>
          ` : ''}
          
          ${patient.medical_conditions && patient.medical_conditions.length > 0 ? `
            <div class="alert-box">
              <strong>🏥 Medical Conditions:</strong> ${patient.medical_conditions.join(', ')}
            </div>
          ` : ''}

          ${patient.emergency_contact_name ? `
            <div class="emergency-contact">
              <h3 style="margin-top: 0;">Emergency Contact</h3>
              <div class="info-item">
                <span class="info-label">Name:</span>
                <span class="info-value">${patient.emergency_contact_name}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Phone:</span>
                <span class="info-value">${patient.emergency_contact_phone || 'N/A'}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Relationship:</span>
                <span class="info-value">${patient.emergency_contact_relationship || 'N/A'}</span>
              </div>
            </div>
          ` : ''}
        </div>
        <div class="page-number">Page 1</div>
      </div>
    `;

    // Medical Records
    if (medicalRecordsData.length > 0) {
      content += `
        <div class="page">
          <div class="header">
            <div class="aimmed-logo">AIMMED</div>
            <h1 class="hospital-name">${hospitalName}</h1>
            <p class="report-title">Medical Records - ${patient.first_name} ${patient.last_name}</p>
          </div>
          
          <div class="section">
            <h2 class="section-title">Medical Visit History</h2>
            <table>
              <thead>
                <tr>
                  <th>Visit Date</th>
                  <th>Chief Complaint</th>
                  <th>Diagnosis</th>
                  <th>Treatment Plan</th>
                  <th>Doctor</th>
                </tr>
              </thead>
              <tbody>
                ${medicalRecordsData.map(record => `
                  <tr>
                    <td>${new Date(record.visit_date).toLocaleDateString()}</td>
                    <td>${record.chief_complaint || 'N/A'}</td>
                    <td>${record.diagnosis || 'N/A'}</td>
                    <td>${record.treatment_plan || 'N/A'}</td>
                    <td>Dr. ${record.profiles?.full_name || 'Unknown'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="page-number">Page 2</div>
        </div>
      `;
    }

    // Prescriptions
    if (prescriptionsData.length > 0) {
      content += `
        <div class="page">
          <div class="header">
            <div class="aimmed-logo">AIMMED</div>
            <h1 class="hospital-name">${hospitalName}</h1>
            <p class="report-title">Prescription History - ${patient.first_name} ${patient.last_name}</p>
          </div>
          
          <div class="section">
            <h2 class="section-title">Current & Past Prescriptions</h2>
            <table>
              <thead>
                <tr>
                  <th>Medication</th>
                  <th>Dosage</th>
                  <th>Frequency</th>
                  <th>Start Date</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th>Doctor</th>
                </tr>
              </thead>
              <tbody>
                ${prescriptionsData.map(prescription => `
                  <tr>
                    <td>${prescription.medication_name}</td>
                    <td>${prescription.dosage}</td>
                    <td>${prescription.frequency}</td>
                    <td>${prescription.start_date ? new Date(prescription.start_date).toLocaleDateString() : 'N/A'}</td>
                    <td>${prescription.duration || 'N/A'}</td>
                    <td><span class="badge">${prescription.status}</span></td>
                    <td>Dr. ${prescription.profiles?.full_name || 'Unknown'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="page-number">Page 3</div>
        </div>
      `;
    }

    // Lab Results
    if (labResultsData.length > 0) {
      content += `
        <div class="page">
          <div class="header">
            <div class="aimmed-logo">AIMMED</div>
            <h1 class="hospital-name">${hospitalName}</h1>
            <p class="report-title">Laboratory Results - ${patient.first_name} ${patient.last_name}</p>
          </div>
          
          <div class="section">
            <h2 class="section-title">Laboratory Test Results</h2>
            <table>
              <thead>
                <tr>
                  <th>Test Date</th>
                  <th>Test Name</th>
                  <th>Results</th>
                  <th>Status</th>
                  <th>Lab</th>
                  <th>Doctor</th>
                </tr>
              </thead>
              <tbody>
                ${labResultsData.map(result => `
                  <tr>
                    <td>${new Date(result.test_date).toLocaleDateString()}</td>
                    <td>${result.test_name}</td>
                    <td>${typeof result.results === 'object' ? JSON.stringify(result.results) : result.results}</td>
                    <td><span class="badge">${result.status}</span></td>
                    <td>${result.lab_name || 'N/A'}</td>
                    <td>Dr. ${result.profiles?.full_name || 'Unknown'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="page-number">Page 4</div>
        </div>
      `;
    }

    // Footer page
    content += `
      <div class="page">
        <div class="footer">
          <p><strong>Report Summary</strong></p>
          <p>Patient: ${patient.first_name} ${patient.last_name}</p>
          <p>Generated: ${currentDateTime}</p>
          <p>Medical Records: ${medicalRecordsData.length} entries</p>
          <p>Prescriptions: ${prescriptionsData.length} entries</p>
          <p>Lab Results: ${labResultsData.length} entries</p>
          <br />
          <p>This comprehensive medical report was generated by ${hospitalName} using AIMMED System</p>
          <p>For any questions regarding this report, please contact the clinic.</p>
        </div>
      </div>
    `;

    return content;
  }, [userProfile]);

  const handlePrintPatient = async (patient: any) => {
    try {
      // Fetch comprehensive patient data for printing
      const [medicalRecordsData, prescriptionsData, labResultsData] = await Promise.all([
        supabase.from("medical_records")
          .select("*, profiles!medical_records_doctor_id_fkey (full_name)")
          .eq("patient_id", patient.id)
          .order("visit_date", { ascending: false }),
        supabase.from("prescriptions")
          .select("*, profiles!prescriptions_doctor_id_fkey (full_name)")
          .eq("patient_id", patient.id)
          .order("prescribed_date", { ascending: false }),
        supabase.from("lab_results")
          .select("*, profiles!lab_results_doctor_id_fkey (full_name)")
          .eq("patient_id", patient.id)
          .order("test_date", { ascending: false })
      ]);

      const content = generatePatientPrintContent(
        patient,
        medicalRecordsData.data || [],
        prescriptionsData.data || [],
        labResultsData.data || []
      );

      await printDocument({
        title: `Patient Record - ${patient.first_name} ${patient.last_name}`,
        content,
        onSuccess: () => {
          toast({
            title: "Printing patient record",
            description: `Comprehensive report for ${patient.first_name} ${patient.last_name}`,
          });
        },
        onError: (error) => {
          console.error("Print error:", error);
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to print patient record",
          });
        }
      });
    } catch (error) {
      console.error("Error printing patient:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to print patient record",
      });
    }
  };

  if (viewingPatient) {
    return (
      <PatientDetailsView
        patientId={viewingPatient}
        onBack={() => setViewingPatient(null)}
        userProfile={userProfile}
      />
    );
  }

  const filteredPatients = patients.filter(patient =>
    `${patient.first_name} ${patient.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.phone?.includes(searchTerm)
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-lg">
          <User className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            {t('patient_management')}
          </h1>
          <p className="text-gray-600">{t('comprehensive_patient_care')}</p>
        </div>
      </div>
      <div className="flex justify-between items-center">
        <div>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { resetForm(); setSelectedPatient(null); }}>
              <Plus className="mr-2 h-4 w-4" />
              {t('add_patient')}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {selectedPatient ? t('edit_patient') : t('new_patient')}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="first_name">{t('first_name')}</Label>
                  <Input
                    id="first_name"
                    value={formData.first_name}
                    onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="last_name">{t('last_name')}</Label>
                  <Input
                    id="last_name"
                    value={formData.last_name}
                    onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date_of_birth">{t('date_of_birth')}</Label>
                  <Input
                    id="date_of_birth"
                    type="date"
                    value={formData.date_of_birth}
                    onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="gender">{t('gender')}</Label>
                  <Select value={formData.gender} onValueChange={(value) => setFormData({ ...formData, gender: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder={t('select_option')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">{t('male')}</SelectItem>
                      <SelectItem value="female">{t('female')}</SelectItem>
                      <SelectItem value="other">{t('other')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="phone">{t('phone')}</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="email">{t('email')}</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="allergies">Allergies (comma-separated)</Label>
                <Input
                  id="allergies"
                  value={formData.allergies}
                  onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
                  placeholder="Penicillin, Peanuts, etc."
                />
              </div>

                {/* IPD specific fields */}
                {patientType === 'IPD' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="admission_date">Admission Date</Label>
                        <Input
                          id="admission_date"
                          type="datetime-local"
                          value={formData.admission_date}
                          onChange={(e) => setFormData({ ...formData, admission_date: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="payment_status">Payment Status</Label>
                        <Select value={formData.payment_status} onValueChange={(value) => setFormData({ ...formData, payment_status: value })}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select payment status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="partial">Partial</SelectItem>
                            <SelectItem value="paid">Paid</SelectItem>
                            <SelectItem value="insurance_pending">Insurance Pending</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="room_number">Room Number</Label>
                        <Input
                          id="room_number"
                          value={formData.room_number}
                          onChange={(e) => setFormData({ ...formData, room_number: e.target.value })}
                          placeholder="e.g., 101"
                        />
                      </div>
                      <div>
                        <Label htmlFor="bed_number">Bed Number</Label>
                        <Input
                          id="bed_number"
                          value={formData.bed_number}
                          onChange={(e) => setFormData({ ...formData, bed_number: e.target.value })}
                          placeholder="e.g., A1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="treatment_cost">Treatment Cost</Label>
                        <Input
                          id="treatment_cost"
                          type="number"
                          step="0.01"
                          value={formData.treatment_cost}
                          onChange={(e) => setFormData({ ...formData, treatment_cost: e.target.value })}
                          placeholder="0.00"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="diagnosis_at_admission">Diagnosis at Admission</Label>
                      <Textarea
                        id="diagnosis_at_admission"
                        value={formData.diagnosis_at_admission}
                        onChange={(e) => setFormData({ ...formData, diagnosis_at_admission: e.target.value })}
                        rows={3}
                        placeholder="Initial diagnosis upon admission"
                      />
                    </div>
                  </>
                )}

                <div>
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={3}
                  />
                </div>

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {selectedPatient ? "Update" : "Create"} Patient
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center space-x-2">
        <Search className="h-4 w-4 text-gray-400" />
        <Input
          placeholder="Search patients by name, email, or phone..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-md"
        />
      </div>

      <div className="grid gap-6">
        {filteredPatients.map((patient) => (
          <Card key={patient.id} className="card-enhanced animate-scale-in hover-scale border-l-4 border-l-blue-500">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">
                    {patient.first_name} {patient.last_name}
                  </CardTitle>
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mt-2">
                    <span>{patient.email}</span>
                    <span>{patient.phone}</span>
                    {patient.date_of_birth && (
                      <span>DOB: {new Date(patient.date_of_birth).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setViewingPatient(patient.id)} 
                    className="hover-scale"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleEdit(patient)} className="hover-scale">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handlePrintPatient(patient)} 
                    className="hover-scale"
                  >
                    <Printer className="h-4 w-4" />
                  </Button>
                  {patientType === 'IPD' && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => {
                        setDischargePatient(patient);
                        setIsDischargeOpen(true);
                      }} 
                      className="hover-scale text-orange-600 border-orange-300 hover:bg-orange-50"
                      title="Discharge Patient"
                    >
                      <FileOutput className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Badge variant={patientType === 'IPD' ? 'destructive' : 'default'}>
                    {patientType}
                  </Badge>
                  {patientType === 'IPD' && patient.room_number && (
                    <Badge variant="outline">Room: {patient.room_number}</Badge>
                  )}
                  {patientType === 'IPD' && patient.bed_number && (
                    <Badge variant="outline">Bed: {patient.bed_number}</Badge>
                  )}
                </div>
                
                {patient.allergies && patient.allergies.length > 0 && (
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium">Allergies:</span>
                    <div className="flex flex-wrap gap-1">
                      {patient.allergies.map((allergy: string, index: number) => (
                        <Badge key={index} variant="destructive" className="text-xs">
                          {allergy}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                {patient.blood_type && (
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium">Blood Type:</span>
                    <Badge variant="outline">{patient.blood_type}</Badge>
                  </div>
                )}
                
                {patientType === 'IPD' && patient.treatment_cost && (
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium">Treatment Cost:</span>
                    <span className="text-sm">₹{patient.treatment_cost}</span>
                    <Badge variant="outline">{patient.payment_status}</Badge>
                  </div>
                )}
                
                {patient.notes && (
                  <div>
                    <span className="text-sm font-medium">Notes:</span>
                    <p className="text-sm text-gray-600 mt-1">{patient.notes}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredPatients.length === 0 && !isLoading && (
        <div className="text-center py-8">
          <p className="text-gray-500">No patients found</p>
        </div>
      )}

      {/* Discharge Form Dialog for IPD patients */}
      {dischargePatient && (
        <DischargeForm
          patient={dischargePatient}
          userProfile={userProfile}
          isOpen={isDischargeOpen}
          onClose={() => {
            setIsDischargeOpen(false);
            setDischargePatient(null);
          }}
        />
      )}
    </div>
  );
};