import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Search, Users, Calendar, FileText, Pill, File } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatInTimeZone } from 'date-fns-tz/formatInTimeZone';

interface SearchResult {
  type: 'patient' | 'appointment' | 'medical_record' | 'prescription' | 'document';
  id: string;
  title: string;
  subtitle: string;
  date?: string;
}

export const GlobalSearch = ({ onNavigate }: { onNavigate?: (view: string, data?: any) => void }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const performSearch = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setIsLoading(true);
    const results: SearchResult[] = [];

    try {
      // Search patients
      const { data: patients } = await supabase
        .from("patients")
        .select("id, first_name, last_name, email, phone")
        .or(`first_name.ilike.%${query}%,last_name.ilike.%${query}%,email.ilike.%${query}%,phone.ilike.%${query}%`);

      patients?.forEach(patient => {
        results.push({
          type: 'patient',
          id: patient.id,
          title: `${patient.first_name} ${patient.last_name}`,
          subtitle: patient.email || patient.phone || 'Patient'
        });
      });

      // Search appointments
      const { data: appointments } = await supabase
        .from("appointments")
        .select(`
          id, 
          appointment_date, 
          reason_for_visit,
          patients!fk_appointments_patient_id (first_name, last_name)
        `)
        .or(`reason_for_visit.ilike.%${query}%`);

      appointments?.forEach(appointment => {
        results.push({
          type: 'appointment',
          id: appointment.id,
          title: `Appointment - ${appointment.patients?.first_name} ${appointment.patients?.last_name}`,
          subtitle: appointment.reason_for_visit || 'Appointment',
          date: formatInTimeZone(appointment.appointment_date, 'Asia/Kolkata', 'dd MMM yyyy')
        });
      });

      // Search medical records
      const { data: medicalRecords } = await supabase
        .from("medical_records")
        .select(`
          id, 
          visit_date, 
          diagnosis, 
          chief_complaint,
          patients!medical_records_patient_id_fkey (first_name, last_name)
        `)
        .or(`diagnosis.ilike.%${query}%,chief_complaint.ilike.%${query}%,notes.ilike.%${query}%`);

      medicalRecords?.forEach(record => {
        results.push({
          type: 'medical_record',
          id: record.id,
          title: `Medical Record - ${record.patients?.first_name} ${record.patients?.last_name}`,
          subtitle: record.diagnosis || record.chief_complaint || 'Medical Record',
          date: formatInTimeZone(record.visit_date, 'Asia/Kolkata', 'dd MMM yyyy')
        });
      });

      // Search prescriptions
      const { data: prescriptions } = await supabase
        .from("prescriptions")
        .select(`
          id, 
          medication_name, 
          prescribed_date,
          patients!prescriptions_patient_id_fkey (first_name, last_name)
        `)
        .or(`medication_name.ilike.%${query}%`);

      prescriptions?.forEach(prescription => {
        results.push({
          type: 'prescription',
          id: prescription.id,
          title: `${prescription.medication_name} - ${prescription.patients?.first_name} ${prescription.patients?.last_name}`,
          subtitle: 'Prescription',
          date: formatInTimeZone(prescription.prescribed_date, 'Asia/Kolkata', 'dd MMM yyyy')
        });
      });

      // Search documents
      const { data: documents } = await supabase
        .from("medical_documents")
        .select(`
          id, 
          title, 
          file_name, 
          created_at,
          patients!medical_documents_patient_id_fkey (first_name, last_name)
        `)
        .or(`title.ilike.%${query}%,file_name.ilike.%${query}%`);

      documents?.forEach(document => {
        results.push({
          type: 'document',
          id: document.id,
          title: `${document.title || document.file_name} - ${document.patients?.first_name} ${document.patients?.last_name}`,
          subtitle: 'Document',
          date: formatInTimeZone(document.created_at, 'Asia/Kolkata', 'dd MMM yyyy')
        });
      });

      setSearchResults(results);
    } catch (error) {
    } finally {
      setIsLoading(false);
    }
  };

  const handleResultClick = (result: SearchResult) => {
    if (onNavigate) {
      switch (result.type) {
        case 'patient':
          // Navigate to medical records for the specific patient
          onNavigate('medical-records', { patientId: result.id });
          break;
        case 'appointment':
          onNavigate('appointments', { appointmentId: result.id });
          break;
        case 'medical_record':
          onNavigate('medical-records', { recordId: result.id });
          break;
        case 'prescription':
          onNavigate('prescriptions', { prescriptionId: result.id });
          break;
        case 'document':
          onNavigate('documents', { documentId: result.id });
          break;
        default:
          break;
      }
    }
    setIsOpen(false);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'patient': return Users;
      case 'appointment': return Calendar;
      case 'medical_record': return FileText;
      case 'prescription': return Pill;
      case 'document': return File;
      default: return Search;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Search className="h-4 w-4" />
          Search CRM
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Search Everything</DialogTitle>
          <DialogDescription className="sr-only">Search across patients, appointments, records, prescriptions, and documents.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search patients, appointments, records, prescriptions..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                performSearch(e.target.value);
              }}
              className="pl-10"
            />
          </div>
          
          <div className="max-h-96 overflow-y-auto space-y-2">
            {isLoading ? (
              <div className="text-center py-4">Searching...</div>
            ) : searchResults.length > 0 ? (
              searchResults.map((result) => {
                const IconComponent = getIcon(result.type);
                return (
                  <Card 
                    key={`${result.type}-${result.id}`} 
                    className="cursor-pointer hover:bg-muted/50 transition-all duration-200 hover-scale"
                    onClick={() => handleResultClick(result)}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center gap-3">
                        <IconComponent className="h-4 w-4 text-muted-foreground" />
                        <div className="flex-1">
                          <p className="font-medium text-sm">{result.title}</p>
                          <p className="text-xs text-muted-foreground">{result.subtitle}</p>
                          {result.date && (
                            <p className="text-xs text-muted-foreground">{result.date}</p>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground capitalize">{result.type.replace('_', ' ')}</span>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            ) : searchQuery.trim() ? (
              <div className="text-center py-4 text-muted-foreground">No results found</div>
            ) : (
              <div className="text-center py-4 text-muted-foreground">Start typing to search</div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};