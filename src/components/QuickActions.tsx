import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, Pill, FlaskConical, Plus, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from 'react-i18next';
import { useKeyboardLanguage } from "@/hooks/useLanguageSupport";
import { PatientManagement } from "./PatientManagement";

interface QuickActionsProps {
  userProfile: any;
  patients: any[];
  onSuccess?: () => void;
}

export const QuickActions = ({ userProfile, patients, onSuccess }: QuickActionsProps) => {
  const { t } = useTranslation();
  useKeyboardLanguage();
  const [selectedPatientType, setSelectedPatientType] = useState<'OPD' | 'IPD' | null>(null);
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [medicalRecordForm, setMedicalRecordForm] = useState({
    patient_id: "",
    chief_complaint: "",
    diagnosis: "",
    treatment_plan: "",
    notes: "",
    follow_up_required: false,
    follow_up_date: "",
  });

  const [prescriptionForm, setPrescriptionForm] = useState({
    patient_id: "",
    medication_name: "",
    dosage: "",
    frequency: "",
    duration: "",
    instructions: "",
    quantity: "",
  });

  const [labRequestForm, setLabRequestForm] = useState({
    patient_id: "",
    test_name: "",
    lab_name: "",
    priority: "routine",
    notes: "",
    expected_completion_date: "",
  });

  const [isLoading, setIsLoading] = useState({
    medical: false,
    prescription: false,
    lab: false,
  });

  const { toast } = useToast();

  const handleCreateMedicalRecord = async () => {
    if (!medicalRecordForm.patient_id) {
      toast({
        variant: "destructive",
        title: t('common.error'),
        description: t('medicalRecords.selectPatientRequired'),
      });
      return;
    }

    setIsLoading(prev => ({ ...prev, medical: true }));

    try {
      const { error } = await supabase
        .from("medical_records")
        .insert([{
          ...medicalRecordForm,
          doctor_id: userProfile.user_id,
          visit_date: new Date().toISOString(),
        }]);

      if (error) throw error;

      toast({
        title: t('common.success'),
        description: t('medicalRecords.recordCreatedSuccess'),
      });

      setMedicalRecordForm({
        patient_id: "",
        chief_complaint: "",
        diagnosis: "",
        treatment_plan: "",
        notes: "",
        follow_up_required: false,
        follow_up_date: "",
      });

      onSuccess?.();
    } catch (error) {
      console.error("Error creating medical record:", error);
      toast({
        variant: "destructive",
        title: t('common.error'),
        description: t('medicalRecords.createRecordFailed'),
      });
    } finally {
      setIsLoading(prev => ({ ...prev, medical: false }));
    }
  };

  const handleCreatePrescription = async () => {
    if (!prescriptionForm.patient_id || !prescriptionForm.medication_name) {
      toast({
        variant: "destructive",
        title: t('common.error'),
        description: t('prescriptions.selectPatientAndMedicine'),
      });
      return;
    }

    setIsLoading(prev => ({ ...prev, prescription: true }));

    try {
      const { error } = await supabase
        .from("prescriptions")
        .insert([{
          ...prescriptionForm,
          doctor_id: userProfile.user_id,
          quantity: prescriptionForm.quantity ? parseInt(prescriptionForm.quantity) : null,
        }]);

      if (error) throw error;

      toast({
        title: t('common.success'),
        description: t('prescriptions.prescriptionCreatedSuccess'),
      });

      setPrescriptionForm({
        patient_id: "",
        medication_name: "",
        dosage: "",
        frequency: "",
        duration: "",
        instructions: "",
        quantity: "",
      });

      onSuccess?.();
    } catch (error) {
      console.error("Error creating prescription:", error);
      toast({
        variant: "destructive",
        title: t('common.error'),
        description: t('prescriptions.createPrescriptionFailed'),
      });
    } finally {
      setIsLoading(prev => ({ ...prev, prescription: false }));
    }
  };

  const handleCreateLabRequest = async () => {
    if (!labRequestForm.patient_id || !labRequestForm.test_name || !labRequestForm.lab_name) {
      toast({
        variant: "destructive",
        title: t('common.error'),
        description: t('labManagement.fillRequiredFields'),
      });
      return;
    }

    setIsLoading(prev => ({ ...prev, lab: true }));

    try {
      // Find an available lab technician for the selected lab
      const { data: availableTechs, error: techError } = await supabase
        .rpc('get_available_lab_technicians', { lab_name_param: labRequestForm.lab_name });

      if (techError) throw techError;

      const assignedTechId = availableTechs && availableTechs.length > 0 ? availableTechs[0].technician_id : null;

      const expectedDate = labRequestForm.expected_completion_date
        ? new Date(labRequestForm.expected_completion_date).toISOString().split('T')[0]
        : null;

      const { error } = await supabase
        .from("lab_requests")
        .insert([{
          patient_id: labRequestForm.patient_id,
          test_name: labRequestForm.test_name,
          lab_name: labRequestForm.lab_name,
          priority: labRequestForm.priority,
          notes: labRequestForm.notes || null,
          expected_completion_date: expectedDate,
          doctor_id: userProfile.user_id,
          assigned_technician_id: assignedTechId,
        }]);

      if (error) throw error;

      toast({
        title: t('common.success'),
        description: t('labManagement.requestCreatedSuccess'),
      });

      setLabRequestForm({
        patient_id: "",
        test_name: "",
        lab_name: "",
        priority: "routine",
        notes: "",
        expected_completion_date: "",
      });

      onSuccess?.();
    } catch (error) {
      console.error("Error creating lab request:", error);
      toast({
        variant: "destructive",
        title: t('common.error'),
        description: t('labManagement.createRequestFailed'),
      });
    } finally {
      setIsLoading(prev => ({ ...prev, lab: false }));
    }
  };

  const quickActionCards = [
    {
      title: t('quickActions.addNewPatient'),
      description: t('quickActions.addNewPatientDesc'),
      icon: User,
      color: "from-teal-500 to-teal-600",
      form: (
        <div className="space-y-4">
          <div className="text-center mb-6">
            <h3 className="text-lg font-semibold mb-2">{t('patientManagement.selectPatientType')}</h3>
            <p className="text-muted-foreground">{t('quickActions.addNewPatientDesc')}</p>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <Button 
              variant="outline"
              className="h-20 flex flex-col items-center justify-center space-y-2"
              onClick={() => {
                setSelectedPatientType('OPD');
                setShowPatientForm(true);
              }}
            >
              <User className="h-6 w-6" />
              <span>{t('patientManagement.opdPatients')}</span>
            </Button>
            
            <Button 
              variant="outline"
              className="h-20 flex flex-col items-center justify-center space-y-2"
              onClick={() => {
                setSelectedPatientType('IPD');
                setShowPatientForm(true);
              }}
            >
              <User className="h-6 w-6" />
              <span>{t('patientManagement.ipdPatients')}</span>
            </Button>
          </div>
        </div>
      ),
    },
    {
      title: t('quickActions.createMedicalRecord'),
      description: t('quickActions.createMedicalRecordDesc'),
      icon: FileText,
      color: "from-blue-500 to-blue-600",
      form: (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>{t('medicalRecords.patient')} *</Label>
            <Select 
              value={medicalRecordForm.patient_id} 
              onValueChange={(value) => setMedicalRecordForm(prev => ({ ...prev, patient_id: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder={t('medicalRecords.selectPatient')} />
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

          <div className="space-y-2">
            <Label>{t('medicalRecords.chiefComplaint')}</Label>
            <Textarea
              value={medicalRecordForm.chief_complaint}
              onChange={(e) => setMedicalRecordForm(prev => ({ ...prev, chief_complaint: e.target.value }))}
              placeholder={t('medicalRecords.chiefComplaintPlaceholder')}
            />
          </div>

          <div className="space-y-2">
            <Label>{t('medicalRecords.diagnosis')}</Label>
            <Textarea
              value={medicalRecordForm.diagnosis}
              onChange={(e) => setMedicalRecordForm(prev => ({ ...prev, diagnosis: e.target.value }))}
              placeholder={t('medicalRecords.diagnosisPlaceholder')}
            />
          </div>

          <div className="space-y-2">
            <Label>{t('medicalRecords.treatmentPlan')}</Label>
            <Textarea
              value={medicalRecordForm.treatment_plan}
              onChange={(e) => setMedicalRecordForm(prev => ({ ...prev, treatment_plan: e.target.value }))}
              placeholder={t('medicalRecords.treatmentPlanPlaceholder')}
            />
          </div>

          <div className="space-y-2">
            <Label>{t('medicalRecords.notes')}</Label>
            <Textarea
              value={medicalRecordForm.notes}
              onChange={(e) => setMedicalRecordForm(prev => ({ ...prev, notes: e.target.value }))}
              placeholder={t('medicalRecords.notesPlaceholder')}
            />
          </div>

          <Button 
            onClick={handleCreateMedicalRecord} 
            disabled={isLoading.medical}
            className="w-full"
          >
            {isLoading.medical ? t('common.creating') : t('medicalRecords.createRecord')}
          </Button>
        </div>
      ),
    },
    {
      title: t('quickActions.writePrescription'),
      description: t('quickActions.writePrescriptionDesc'),
      icon: Pill,
      color: "from-green-500 to-green-600",
      form: (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>{t('prescriptions.patient')} *</Label>
            <Select 
              value={prescriptionForm.patient_id} 
              onValueChange={(value) => setPrescriptionForm(prev => ({ ...prev, patient_id: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder={t('prescriptions.selectPatient')} />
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

          <div className="space-y-2">
            <Label>{t('prescriptions.medicationName')} *</Label>
            <Input
              value={prescriptionForm.medication_name}
              onChange={(e) => setPrescriptionForm(prev => ({ ...prev, medication_name: e.target.value }))}
              placeholder={t('prescriptions.medicationPlaceholder')}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t('prescriptions.dosage')}</Label>
              <Input
                value={prescriptionForm.dosage}
                onChange={(e) => setPrescriptionForm(prev => ({ ...prev, dosage: e.target.value }))}
                placeholder={t('prescriptions.dosagePlaceholder')}
              />
            </div>
            <div className="space-y-2">
              <Label>{t('prescriptions.frequency')}</Label>
              <Input
                value={prescriptionForm.frequency}
                onChange={(e) => setPrescriptionForm(prev => ({ ...prev, frequency: e.target.value }))}
                placeholder={t('prescriptions.frequencyPlaceholder')}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t('prescriptions.duration')}</Label>
              <Input
                value={prescriptionForm.duration}
                onChange={(e) => setPrescriptionForm(prev => ({ ...prev, duration: e.target.value }))}
                placeholder={t('prescriptions.durationPlaceholder')}
              />
            </div>
            <div className="space-y-2">
              <Label>{t('prescriptions.quantity')}</Label>
              <Input
                type="number"
                value={prescriptionForm.quantity}
                onChange={(e) => setPrescriptionForm(prev => ({ ...prev, quantity: e.target.value }))}
                placeholder={t('prescriptions.quantityPlaceholder')}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>{t('prescriptions.instructions')}</Label>
            <Textarea
              value={prescriptionForm.instructions}
              onChange={(e) => setPrescriptionForm(prev => ({ ...prev, instructions: e.target.value }))}
              placeholder={t('prescriptions.instructionsPlaceholder')}
            />
          </div>

          <Button 
            onClick={handleCreatePrescription} 
            disabled={isLoading.prescription}
            className="w-full"
          >
            {isLoading.prescription ? t('common.creating') : t('prescriptions.createPrescription')}
          </Button>
        </div>
      ),
    },
    {
      title: t('quickActions.newLabRequest'),
      description: t('quickActions.newLabRequestDesc'),
      icon: FlaskConical,
      color: "from-purple-500 to-purple-600",
      form: (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>{t('labManagement.patient')} *</Label>
            <Select 
              value={labRequestForm.patient_id} 
              onValueChange={(value) => setLabRequestForm(prev => ({ ...prev, patient_id: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder={t('labManagement.selectPatient')} />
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

          <div className="space-y-2">
            <Label>{t('labManagement.testName')} *</Label>
            <Input
              value={labRequestForm.test_name}
              onChange={(e) => setLabRequestForm(prev => ({ ...prev, test_name: e.target.value }))}
              placeholder={t('labManagement.testNamePlaceholder')}
            />
          </div>

          <div className="space-y-2">
            <Label>{t('labManagement.labName')} *</Label>
            <Input
              value={labRequestForm.lab_name}
              onChange={(e) => setLabRequestForm(prev => ({ ...prev, lab_name: e.target.value }))}
              placeholder={t('labManagement.labNamePlaceholder')}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t('labManagement.priority')}</Label>
              <Select 
                value={labRequestForm.priority} 
                onValueChange={(value) => setLabRequestForm(prev => ({ ...prev, priority: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="routine">{t('labManagement.routine')}</SelectItem>
                  <SelectItem value="urgent">{t('labManagement.urgent')}</SelectItem>
                  <SelectItem value="stat">{t('labManagement.stat')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t('labManagement.expectedCompletion')}</Label>
              <Input
                type="date"
                value={labRequestForm.expected_completion_date}
                onChange={(e) => setLabRequestForm(prev => ({ ...prev, expected_completion_date: e.target.value }))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>{t('labManagement.notes')}</Label>
            <Textarea
              value={labRequestForm.notes}
              onChange={(e) => setLabRequestForm(prev => ({ ...prev, notes: e.target.value }))}
              placeholder={t('labManagement.notesPlaceholder')}
            />
          </div>

          <Button 
            onClick={handleCreateLabRequest} 
            disabled={isLoading.lab}
            className="w-full"
          >
            {isLoading.lab ? t('common.creating') : t('labManagement.createRequest')}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {quickActionCards.map((action, index) => {
          const Icon = action.icon;
          return (
            <Dialog key={index}>
              <DialogTrigger asChild>
                <Card className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-105">
                  <CardContent className="p-6">
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-r ${action.color} flex items-center justify-center mb-4`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{action.title}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{action.description}</p>
                    <div className="flex items-center text-primary font-medium">
                      <Plus className="h-4 w-4 mr-1" />
                      {t('quickActions.quickAdd')}
                    </div>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Icon className="h-5 w-5" />
                    {action.title}
                  </DialogTitle>
                </DialogHeader>
                {action.form}
              </DialogContent>
            </Dialog>
          );
        })}
      </div>

      {/* Patient Form Dialog */}
      <Dialog open={showPatientForm} onOpenChange={setShowPatientForm}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              {t('patientManagement.addNewPatient', { type: selectedPatientType })}
            </DialogTitle>
          </DialogHeader>
          {selectedPatientType && (
            <PatientManagement 
              userProfile={userProfile} 
              patientType={selectedPatientType}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};