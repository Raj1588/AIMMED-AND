import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Printer } from 'lucide-react';
import { printDocument, getPrintStyles } from '@/utils/printUtils';
import { useToast } from '@/hooks/use-toast';

interface PrintablePatientCardProps {
  patient: any;
  medicalRecords?: any[];
  prescriptions?: any[];
  labResults?: any[];
  showPrintButton?: boolean;
  userProfile?: any;
}

export const PrintablePatientCard = ({ 
  patient, 
  medicalRecords = [], 
  prescriptions = [], 
  labResults = [],
  showPrintButton = true,
  userProfile 
}: PrintablePatientCardProps) => {
  const { toast } = useToast();
  
  const generatePrintContent = (): string => {
    const hospitalName = userProfile?.hospital_name || 'Medical Center';
    const currentDate = new Date().toLocaleDateString();
    const currentDateTime = new Date().toLocaleString();
    
    let content = `
      <!-- Page 1: Patient Basic Information -->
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

    // Page 2: Medical Records
    if (medicalRecords.length > 0) {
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
                  <th>Follow-up</th>
                </tr>
              </thead>
              <tbody>
                ${medicalRecords.map(record => `
                  <tr>
                    <td>${new Date(record.visit_date).toLocaleDateString()}</td>
                    <td>${record.chief_complaint || 'N/A'}</td>
                    <td>${record.diagnosis || 'N/A'}</td>
                    <td>${record.treatment_plan || 'N/A'}</td>
                    <td>${record.follow_up_required ? (record.follow_up_date ? new Date(record.follow_up_date).toLocaleDateString() : 'Required') : 'No'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="page-number">Page 2</div>
        </div>
      `;
    }

    // Page 3: Prescriptions
    if (prescriptions.length > 0) {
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
                </tr>
              </thead>
              <tbody>
                ${prescriptions.map(prescription => `
                  <tr>
                    <td>${prescription.medication_name}</td>
                    <td>${prescription.dosage}</td>
                    <td>${prescription.frequency}</td>
                    <td>${prescription.start_date ? new Date(prescription.start_date).toLocaleDateString() : 'N/A'}</td>
                    <td>${prescription.duration || 'N/A'}</td>
                    <td><span class="badge">${prescription.status}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="page-number">Page 3</div>
        </div>
      `;
    }

    // Page 4: Lab Results
    if (labResults.length > 0) {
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
                  <th>Reference Range</th>
                  <th>Status</th>
                  <th>Lab</th>
                </tr>
              </thead>
              <tbody>
                ${labResults.map(result => `
                  <tr>
                    <td>${new Date(result.test_date).toLocaleDateString()}</td>
                    <td>${result.test_name}</td>
                    <td>${typeof result.results === 'object' ? JSON.stringify(result.results) : result.results}</td>
                    <td>${typeof result.reference_ranges === 'object' ? JSON.stringify(result.reference_ranges) : result.reference_ranges || 'N/A'}</td>
                    <td><span class="badge">${result.status}</span></td>
                    <td>${result.lab_name || 'N/A'}</td>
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
          <p>Medical Records: ${medicalRecords.length} entries</p>
          <p>Prescriptions: ${prescriptions.length} entries</p>
          <p>Lab Results: ${labResults.length} entries</p>
          <br />
          <p>This comprehensive medical report was generated by ${hospitalName} using AIMMED System</p>
          <p>For any questions regarding this report, please contact the clinic.</p>
        </div>
      </div>
    `;

    return content;
  };

  const handlePrint = async () => {
    try {
      await printDocument({
        title: `Patient Record - ${patient.first_name} ${patient.last_name}`,
        content: generatePrintContent(),
        onSuccess: () => {
          toast({
            title: "Printing patient record",
            description: `Comprehensive report for ${patient.first_name} ${patient.last_name}`,
          });
        },
        onError: (error) => {
          console.error('Print error:', error);
          toast({
            variant: "destructive",
            title: "Print Error",
            description: "Failed to print patient record. Please try again.",
          });
        }
      });
    } catch (error) {
      console.error('Print error:', error);
      toast({
        variant: "destructive",
        title: "Print Error",
        description: "Failed to print patient record. Please try again.",
      });
    }
  };

  return (
    <Card className="print:shadow-none">
      <CardHeader className="print:pb-2">
        <div className="flex justify-between items-start">
          <CardTitle className="text-2xl">Patient Medical Record</CardTitle>
          {showPrintButton && (
            <Button onClick={handlePrint} variant="outline" size="sm" className="print:hidden">
              <Printer className="h-4 w-4 mr-2" />
              Print Record
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {/* Preview content for screen display */}
        <div id={`printable-patient-${patient.id}`} className="space-y-6">
          {/* Patient Info Summary */}
          <div className="bg-muted p-4 rounded-lg">
            <h3 className="font-semibold text-lg mb-3">Patient Information</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="font-medium">Name:</span> {patient.first_name} {patient.last_name}</div>
              <div><span className="font-medium">DOB:</span> {patient.date_of_birth ? new Date(patient.date_of_birth).toLocaleDateString() : 'N/A'}</div>
              <div><span className="font-medium">Gender:</span> {patient.gender || 'N/A'}</div>
              <div><span className="font-medium">Blood Type:</span> {patient.blood_type || 'N/A'}</div>
              <div><span className="font-medium">Phone:</span> {patient.phone || 'N/A'}</div>
              <div><span className="font-medium">Type:</span> {patient.patient_type}</div>
            </div>
          </div>

          {/* Records Summary */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-lg text-center">
              <div className="text-2xl font-bold text-blue-600">{medicalRecords.length}</div>
              <div className="text-sm text-muted-foreground">Medical Records</div>
            </div>
            <div className="bg-green-50 dark:bg-green-950 p-3 rounded-lg text-center">
              <div className="text-2xl font-bold text-green-600">{prescriptions.length}</div>
              <div className="text-sm text-muted-foreground">Prescriptions</div>
            </div>
            <div className="bg-purple-50 dark:bg-purple-950 p-3 rounded-lg text-center">
              <div className="text-2xl font-bold text-purple-600">{labResults.length}</div>
              <div className="text-sm text-muted-foreground">Lab Results</div>
            </div>
          </div>

          {patient.allergies && patient.allergies.length > 0 && (
            <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 p-3 rounded-lg">
              <strong className="text-red-700 dark:text-red-300">⚠️ Allergies:</strong>{' '}
              <span className="text-red-600 dark:text-red-400">{patient.allergies.join(', ')}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
