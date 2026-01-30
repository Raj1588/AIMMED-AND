import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Download, Printer, User, Phone, Mail, Calendar, Heart, Activity } from "lucide-react";
import jsPDF from 'jspdf';
import { PrintablePatientCard } from "./PrintablePatientCard";

interface PatientDetailsViewProps {
  patientId: string;
  onBack: () => void;
  userProfile: any;
}

export const PatientDetailsView = ({ patientId, onBack, userProfile }: PatientDetailsViewProps) => {
  const [patient, setPatient] = useState<any>(null);
  const [medicalRecords, setMedicalRecords] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [labResults, setLabResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  // Debounce timer ref
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  const debouncedRefresh = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      fetchPatientDetails();
    }, 500);
  }, [patientId]);

  useEffect(() => {
    fetchPatientDetails();

    // Consolidated single channel for all patient-related data
    const patientDataChannel = supabase
      .channel(`patient-details-${patientId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'medical_records',
        filter: `patient_id=eq.${patientId}`
      }, debouncedRefresh)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'prescriptions',
        filter: `patient_id=eq.${patientId}`
      }, debouncedRefresh)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'lab_results',
        filter: `patient_id=eq.${patientId}`
      }, debouncedRefresh)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'lab_communications'
      }, debouncedRefresh)
      .subscribe();

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      supabase.removeChannel(patientDataChannel);
    };
  }, [patientId, debouncedRefresh]);

  const fetchPatientDetails = async () => {
    try {
      // Fetch patient details
      const { data: patientData, error: patientError } = await supabase
        .from("patients")
        .select("*")
        .eq("id", patientId)
        .single();

      if (patientError) throw patientError;
      setPatient(patientData);

      // Fetch medical records
      const { data: recordsData, error: recordsError } = await supabase
        .from("medical_records")
        .select("*, profiles!medical_records_doctor_id_fkey (full_name)")
        .eq("patient_id", patientId)
        .order("visit_date", { ascending: false });

      if (recordsError) throw recordsError;
      setMedicalRecords(recordsData || []);

      // Fetch prescriptions
      const { data: prescData, error: prescError } = await supabase
        .from("prescriptions")
        .select("*, profiles!prescriptions_doctor_id_fkey (full_name)")
        .eq("patient_id", patientId)
        .order("prescribed_date", { ascending: false });

      if (prescError) throw prescError;
      setPrescriptions(prescData || []);

      // Fetch lab results from lab_results table
      const { data: labData, error: labError } = await supabase
        .from("lab_results")
        .select("*, profiles!lab_results_doctor_id_fkey (full_name)")
        .eq("patient_id", patientId)
        .order("test_date", { ascending: false });

      // Create patient name for matching with lab_communications (normalize spaces)
      const first = (patientData.first_name || '').trim();
      const last = (patientData.last_name || '').trim();
      const fullName = `${first} ${last}`;
      
      // Fetch lab communications (results uploaded by lab technicians)
      // Match using patient name patterns
      const { data: labCommData, error: labCommError } = await supabase
        .from("lab_communications")
        .select("*")
        .ilike("patient_external_id", `%${first}%${last}%`)
        .order("test_date", { ascending: false });

      if (labCommError) {
      }
      
      // Filter lab communications for completed results with actual data
      const completedLabComms = (labCommData || []).filter(comm => 
        comm.results && 
        typeof comm.results === 'object' && 
        Object.keys(comm.results).length > 0 &&
        comm.status === 'completed'
      );
      
      // Also get lab communications that have file attachments (even if pending)
      const labCommsWithFiles = (labCommData || []).filter(comm => 
        comm.file_attachments && 
        comm.file_attachments.length > 0
      );
      
      // Combine all relevant lab communications
      const allLabComms = [...completedLabComms, ...labCommsWithFiles]
        .filter((comm, index, self) => 
          index === self.findIndex(c => c.id === comm.id) // Remove duplicates
        );
      
      // Combine all lab results
      const combinedLabResults = [
        ...(labData || []),
        ...allLabComms.map(comm => ({
          ...comm,
          test_name: comm.test_name,
          results: comm.results,
          reference_ranges: comm.reference_ranges,
          test_date: comm.test_date,
          lab_name: comm.lab_name,
          status: comm.status,
          file_attachments: comm.file_attachments,
          source: 'lab_communication'
        }))
      ];

      if (labError) throw labError;
      setLabResults(combinedLabResults);

    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch patient details",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    let yPosition = 20;

    // Page 1: Basic Info
    doc.setFontSize(20);
    doc.text('Medical Report', 20, yPosition);
    yPosition += 20;

    doc.setFontSize(16);
    doc.text('Patient Information', 20, yPosition);
    yPosition += 15;

    doc.setFontSize(12);
    const basicInfo = [
      `Name: ${patient?.first_name} ${patient?.last_name}`,
      `Date of Birth: ${patient?.date_of_birth ? new Date(patient.date_of_birth).toLocaleDateString() : 'N/A'}`,
      `Gender: ${patient?.gender || 'N/A'}`,
      `Phone: ${patient?.phone || 'N/A'}`,
      `Email: ${patient?.email || 'N/A'}`,
      `Blood Type: ${patient?.blood_type || 'N/A'}`,
      `Patient Type: ${patient?.patient_type || 'OPD'}`,
    ];

    basicInfo.forEach(info => {
      doc.text(info, 20, yPosition);
      yPosition += 8;
    });

    if (patient?.allergies && patient.allergies.length > 0) {
      yPosition += 5;
      doc.text(`Allergies: ${patient.allergies.join(', ')}`, 20, yPosition);
      yPosition += 8;
    }

    // Page 2: Medical Records & Prescriptions
    doc.addPage();
    yPosition = 20;

    doc.setFontSize(16);
    doc.text('Medical Records', 20, yPosition);
    yPosition += 15;

    medicalRecords.forEach((record, index) => {
      if (yPosition > 250) {
        doc.addPage();
        yPosition = 20;
      }
      
      doc.setFontSize(12);
      doc.text(`Record ${index + 1} - ${new Date(record.visit_date).toLocaleDateString()}`, 20, yPosition);
      yPosition += 8;
      
      if (record.diagnosis) {
        doc.text(`Diagnosis: ${record.diagnosis}`, 25, yPosition);
        yPosition += 6;
      }
      
      if (record.treatment_plan) {
        doc.text(`Treatment: ${record.treatment_plan}`, 25, yPosition);
        yPosition += 6;
      }
      
      yPosition += 5;
    });

    yPosition += 10;
    doc.setFontSize(16);
    doc.text('Prescriptions', 20, yPosition);
    yPosition += 15;

    prescriptions.forEach((prescription, index) => {
      if (yPosition > 250) {
        doc.addPage();
        yPosition = 20;
      }
      
      doc.setFontSize(12);
      doc.text(`${index + 1}. ${prescription.medication_name}`, 20, yPosition);
      yPosition += 8;
      doc.text(`   Dosage: ${prescription.dosage}, Frequency: ${prescription.frequency}`, 25, yPosition);
      yPosition += 6;
      if (prescription.instructions) {
        doc.text(`   Instructions: ${prescription.instructions}`, 25, yPosition);
        yPosition += 6;
      }
      yPosition += 5;
    });

    // Page 3+: Lab Results (one per page)
    labResults.forEach((result, index) => {
      doc.addPage();
      yPosition = 20;
      
      doc.setFontSize(16);
      doc.text(`Lab Result ${index + 1}: ${result.test_name}`, 20, yPosition);
      yPosition += 15;
      
      doc.setFontSize(12);
      doc.text(`Test Date: ${new Date(result.test_date).toLocaleDateString()}`, 20, yPosition);
      yPosition += 8;
      
      if (result.lab_name) {
        doc.text(`Lab: ${result.lab_name}`, 20, yPosition);
        yPosition += 8;
      }
      
      yPosition += 10;
      doc.text('Results:', 20, yPosition);
      yPosition += 10;
      
      if (result.results && typeof result.results === 'object') {
        Object.entries(result.results).forEach(([key, value]) => {
          doc.text(`${key}: ${value}`, 25, yPosition);
          yPosition += 6;
        });
      }
    });

    doc.save(`${patient?.first_name}_${patient?.last_name}_medical_report.pdf`);
  };

  const handlePrint = () => {
    // Use the PrintablePatientCard component for better print formatting
    const printableComponent = document.getElementById('comprehensive-patient-record');
    if (printableComponent) {
      window.print();
    }
  };

  if (isLoading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  if (!patient) {
    return <div className="text-center">Patient not found</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={onBack} className="hover-scale">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Patients
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {patient.first_name} {patient.last_name}
            </h1>
            <p className="text-gray-600">Complete Patient Profile</p>
          </div>
        </div>
        <div className="flex space-x-2">
          <Button onClick={generatePDF} className="hover-scale">
            <Download className="h-4 w-4 mr-2" />
            Download PDF
          </Button>
        </div>
      </div>

      {/* Comprehensive Printable Patient Record */}
      <div id="comprehensive-patient-record" className="hidden print:block">
            <PrintablePatientCard
              patient={patient}
              medicalRecords={medicalRecords}
              prescriptions={prescriptions}
              labResults={labResults}
              showPrintButton={false}
              userProfile={userProfile}
            />
      </div>

      {/* Screen-only detailed view */}
      <div className="print:hidden space-y-6">

      {/* Basic Information */}
      <Card className="hover-scale">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <User className="h-5 w-5" />
            <span>Basic Information</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-gray-500" />
              <span className="text-sm">
                <strong>DOB:</strong> {patient.date_of_birth ? new Date(patient.date_of_birth).toLocaleDateString() : 'N/A'}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm">
                <strong>Gender:</strong> {patient.gender || 'N/A'}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Phone className="h-4 w-4 text-gray-500" />
              <span className="text-sm">
                <strong>Phone:</strong> {patient.phone || 'N/A'}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Mail className="h-4 w-4 text-gray-500" />
              <span className="text-sm">
                <strong>Email:</strong> {patient.email || 'N/A'}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Heart className="h-4 w-4 text-gray-500" />
              <span className="text-sm">
                <strong>Blood Type:</strong> {patient.blood_type || 'N/A'}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant={patient.patient_type === 'IPD' ? 'destructive' : 'default'}>
                {patient.patient_type || 'OPD'}
              </Badge>
            </div>
          </div>
          
          {patient.allergies && patient.allergies.length > 0 && (
            <div className="mt-4">
              <strong className="text-sm">Allergies:</strong>
              <div className="flex flex-wrap gap-1 mt-2">
                {patient.allergies.map((allergy: string, index: number) => (
                  <Badge key={index} variant="destructive" className="text-xs">
                    {allergy}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Medical Records */}
      <Card className="hover-scale">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Activity className="h-5 w-5" />
            <span>Medical Records ({medicalRecords.length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {medicalRecords.length > 0 ? (
            <div className="space-y-4">
              {medicalRecords.map((record) => (
                <div key={record.id} className="border-l-4 border-blue-500 pl-4 py-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium">{new Date(record.visit_date).toLocaleDateString()}</p>
                      <p className="text-sm text-gray-600">Dr. {record.profiles?.full_name}</p>
                    </div>
                  </div>
                  {record.diagnosis && (
                    <div className="mt-2">
                      <strong className="text-sm">Diagnosis:</strong>
                      <p className="text-sm text-gray-600">{record.diagnosis}</p>
                    </div>
                  )}
                  {record.treatment_plan && (
                    <div className="mt-2">
                      <strong className="text-sm">Treatment:</strong>
                      <p className="text-sm text-gray-600">{record.treatment_plan}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No medical records found</p>
          )}
        </CardContent>
      </Card>

      {/* Prescriptions */}
      <Card className="hover-scale">
        <CardHeader>
          <CardTitle>Prescriptions ({prescriptions.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {prescriptions.length > 0 ? (
            <div className="space-y-4">
              {prescriptions.map((prescription) => (
                <div key={prescription.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium">{prescription.medication_name}</h4>
                      <p className="text-sm text-gray-600">
                        {prescription.dosage} - {prescription.frequency}
                      </p>
                      <p className="text-sm text-gray-500">
                        Prescribed: {new Date(prescription.prescribed_date).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant={prescription.status === 'active' ? 'default' : 'secondary'}>
                      {prescription.status}
                    </Badge>
                  </div>
                  {prescription.instructions && (
                    <p className="text-sm text-gray-600 mt-2">{prescription.instructions}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No prescriptions found</p>
          )}
        </CardContent>
      </Card>

      {/* Lab Results */}
      <Card className="hover-scale">
        <CardHeader>
          <CardTitle>Lab Results ({labResults.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {labResults.length > 0 ? (
            <div className="space-y-4">
              {labResults.map((result) => (
                <div key={result.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium">{result.test_name}</h4>
                      <p className="text-sm text-gray-600">
                        Test Date: {new Date(result.test_date).toLocaleDateString()}
                      </p>
                      {result.lab_name && (
                        <p className="text-sm text-gray-500">Lab: {result.lab_name}</p>
                      )}
                    </div>
                    <Badge variant="outline">{result.status}</Badge>
                  </div>
                   
                   {result.results && typeof result.results === 'object' && Object.keys(result.results).length > 0 && (
                     <div className="mt-3 p-3 bg-gray-50 rounded">
                       <strong className="text-sm">Results:</strong>
                       <div className="mt-1 space-y-1">
                         {Object.entries(result.results).map(([key, value]: [string, any]) => (
                           <div key={key} className="flex justify-between text-sm">
                             <span className="capitalize">{key.replace('_', ' ')}:</span>
                             <span className="font-medium">{value}</span>
                           </div>
                         ))}
                       </div>
                     </div>
                   )}
                   
                   {result.file_attachments && result.file_attachments.length > 0 && (
                     <div className="mt-3 p-3 bg-blue-50 rounded">
                       <strong className="text-sm">Attached Files:</strong>
                       <div className="mt-1 space-y-1">
                         {result.file_attachments.map((file: string, index: number) => (
                           <div key={index} className="text-sm">
                             <a href={file} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                               View Lab Report {index + 1}
                             </a>
                           </div>
                         ))}
                       </div>
                     </div>
                   )}
                   
                   {result.notes && (
                     <div className="mt-2">
                       <strong className="text-sm">Notes:</strong>
                       <p className="text-sm text-gray-600">{result.notes}</p>
                     </div>
                   )}
                   
                   {result.source === 'lab_communication' && (
                     <div className="mt-2">
                       <Badge variant="secondary" className="text-xs">
                         Uploaded by Lab Technician
                       </Badge>
                     </div>
                   )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No lab results found</p>
          )}
        </CardContent>
      </Card>
      </div>
    </div>
  );
};