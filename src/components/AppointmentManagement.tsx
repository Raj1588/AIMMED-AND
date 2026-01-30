import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Plus, Calendar, Clock, User, Edit, MessageCircle, CheckCircle, AlertTriangle, Filter } from "lucide-react";
import { useTranslation } from 'react-i18next';
import { useKeyboardLanguage, useLocalizedFormatting } from "@/hooks/useLanguageSupport";
import { fromZonedTime } from 'date-fns-tz/fromZonedTime';
import { toZonedTime } from 'date-fns-tz/toZonedTime';
import { formatInTimeZone } from 'date-fns-tz/formatInTimeZone';

interface AppointmentManagementProps {
  userProfile: any;
}

export const AppointmentManagement = ({ userProfile }: AppointmentManagementProps) => {
  const { t } = useTranslation();
  const { formatDate } = useLocalizedFormatting();
  useKeyboardLanguage();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [isFetching, setIsFetching] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [formData, setFormData] = useState({
    patient_id: "",
    doctor_id: "",
    appointment_date: "",
    appointment_time: "",
    duration_minutes: "30",
    reason_for_visit: "",
    notes: "",
      status: "scheduled" as const,
  });
  const { toast } = useToast();

  // Debounce timer ref
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  const debouncedRefresh = useCallback((refreshFn: () => void) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(refreshFn, 1000);
  }, []);

  useEffect(() => {
    fetchAppointments();
    fetchPatients();
    fetchDoctors();

    // Consolidated real-time subscription
    const appointmentsChannel = supabase
      .channel('appointments-management-realtime')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'appointments'
      }, () => {
        debouncedRefresh(fetchAppointments);
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'patients'
      }, () => {
        debouncedRefresh(fetchPatients);
      })
      .subscribe();

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      supabase.removeChannel(appointmentsChannel);
    };
  }, [debouncedRefresh]);

  const fetchAppointments = async () => {
    try {
      const { data, error } = await supabase
        .from("appointments")
        .select(`
          *,
          patients!fk_appointments_patient_id (first_name, last_name),
          profiles!fk_appointments_doctor_id (full_name)
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setAppointments(data || []);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch appointments",
      });
    } finally {
      setIsFetching(false);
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

  const fetchDoctors = async () => {
    try {
      const { data, error } = await (supabase as any)
        .rpc('get_user_directory', { _role: 'doctor', _only_active: true });

      if (error) throw error;
      setDoctors((data as any[]) || []);
    } catch (error) {
      console.error("Error fetching doctors:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.patient_id || !formData.doctor_id || !formData.appointment_date || !formData.appointment_time) {
      toast({
        variant: "destructive",
        title: "Missing details",
        description: "Please select patient, doctor, date and time.",
      });
      return;
    }

    setIsSaving(true);

    try {
      // Convert IST input to UTC for storage
      const dateTimeString = `${formData.appointment_date}T${formData.appointment_time}:00`;
      const utcDate = fromZonedTime(dateTimeString, 'Asia/Kolkata');

      const duration = parseInt(formData.duration_minutes);

      const appointmentData = {
        patient_id: formData.patient_id,
        doctor_id: formData.doctor_id,
        appointment_date: utcDate.toISOString(),
        duration_minutes: Number.isFinite(duration) ? duration : 30,
        reason_for_visit: formData.reason_for_visit,
        notes: formData.notes,
        status: formData.status,
      };
      if (selectedAppointment) {
        const { error } = await supabase
          .from("appointments")
          .update(appointmentData)
          .eq("id", selectedAppointment.id);

        if (error) throw error;
        toast({ title: "Appointment updated successfully" });
      } else {
        const { error } = await supabase
          .from("appointments")
          .insert([appointmentData]);

        if (error) throw error;
        toast({ title: "Appointment scheduled successfully" });
      }

      setIsDialogOpen(false);
      setSelectedAppointment(null);
      resetForm();
      fetchAppointments();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save appointment",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const resetForm = () => {
    setFormData({
      patient_id: "",
      doctor_id: userProfile?.role === "doctor" ? userProfile.user_id : "",
      appointment_date: "",
      appointment_time: "",
      duration_minutes: "30",
      reason_for_visit: "",
      notes: "",
      status: "scheduled" as const,
    });
  };

  const sendWhatsAppReminder = async (appointmentId: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('send-whatsapp-reminder', {
        body: { appointmentId }
      });

      if (error) throw error;

      toast({
        title: "WhatsApp reminder sent",
        description: `Reminder sent to ${data.phoneNumber}`,
      });

      fetchAppointments(); // Refresh to show updated reminder status
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to send WhatsApp reminder",
      });
    }
  };

  const handleEdit = (appointment: any) => {
    setSelectedAppointment(appointment);
    // Convert from UTC to IST for display
    const formattedDate = formatInTimeZone(appointment.appointment_date, 'Asia/Kolkata', 'yyyy-MM-dd');
    const formattedTime = formatInTimeZone(appointment.appointment_date, 'Asia/Kolkata', 'HH:mm');
    
    setFormData({
      patient_id: appointment.patient_id,
      doctor_id: appointment.doctor_id,
      appointment_date: formattedDate,
      appointment_time: formattedTime,
      duration_minutes: appointment.duration_minutes?.toString() || "30",
      reason_for_visit: appointment.reason_for_visit || "",
      notes: appointment.notes || "",
      status: appointment.status,
    });
    setIsDialogOpen(true);
  };

  const updateAppointmentStatus = async (appointmentId: string, status: "scheduled" | "confirmed" | "in_progress" | "completed" | "cancelled" | "no_show") => {
    try {
      const { error } = await supabase
        .from("appointments")
        .update({ status })
        .eq("id", appointmentId);

      if (error) throw error;
      
      toast({ title: `Appointment marked as ${status}` });
      fetchAppointments();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update appointment status",
      });
    }
  };

  const isAppointmentOverdue = (appointmentDate: string) => {
    const appointmentTime = new Date(appointmentDate);
    const currentTime = new Date();
    return currentTime > appointmentTime;
  };

  const filteredAppointments = appointments.filter(appointment => {
    if (statusFilter === "all") return true;
    return appointment.status === statusFilter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "scheduled":
        return "bg-blue-100 text-blue-800";
      case "confirmed":
        return "bg-green-100 text-green-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      case "completed":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3 mb-4 sm:mb-6">
        <div className="p-2 sm:p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-lg w-fit">
          <Calendar className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Appointment Management
          </h1>
          <p className="text-sm sm:text-base text-gray-600">Schedule and manage patient appointments</p>
        </div>
      </div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { resetForm(); setSelectedAppointment(null); }} className="w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" />
              Schedule Appointment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-[95vw] sm:max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-lg sm:text-xl">
                {selectedAppointment ? "Edit Appointment" : "Schedule New Appointment"}
              </DialogTitle>
              <DialogDescription className="sr-only">Create or edit a patient appointment. All times are shown in IST.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  <Label htmlFor="doctor_id">Doctor</Label>
                  <Select 
                    value={formData.doctor_id} 
                    onValueChange={(value) => setFormData({ ...formData, doctor_id: value })}
                    disabled={userProfile?.role === "doctor"}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select doctor" />
                    </SelectTrigger>
                    <SelectContent>
                      {doctors.map((doctor) => (
                        <SelectItem key={doctor.user_id} value={doctor.user_id}>
                          {doctor.full_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="appointment_date">Date</Label>
                  <Input
                    id="appointment_date"
                    type="date"
                    value={formData.appointment_date}
                    onChange={(e) => setFormData({ ...formData, appointment_date: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="appointment_time">Time</Label>
                  <Input
                    id="appointment_time"
                    type="time"
                    value={formData.appointment_time}
                    onChange={(e) => setFormData({ ...formData, appointment_time: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="duration_minutes">Duration</Label>
                  <Select value={formData.duration_minutes} onValueChange={(value) => setFormData({ ...formData, duration_minutes: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">15 min</SelectItem>
                      <SelectItem value="30">30 min</SelectItem>
                      <SelectItem value="45">45 min</SelectItem>
                      <SelectItem value="60">1 hour</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="reason_for_visit">Reason for Visit</Label>
                <Input
                  id="reason_for_visit"
                  value={formData.reason_for_visit}
                  onChange={(e) => setFormData({ ...formData, reason_for_visit: e.target.value })}
                  placeholder="Annual checkup, follow-up, etc."
                />
              </div>

              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value as any })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="no_show">No Show</SelectItem>
                  </SelectContent>
                </Select>
              </div>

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
                <Button type="submit" disabled={isSaving}>
                  {selectedAppointment ? "Update" : "Schedule"} Appointment
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="mb-4 sm:mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:space-x-2">
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4" />
            <Label className="whitespace-nowrap">Filter:</Label>
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Appointments</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
              <SelectItem value="no_show">No Show</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-3 sm:gap-4 md:gap-6">
        {filteredAppointments.map((appointment) => (
          <Card key={appointment.id} className="card-enhanced animate-scale-in hover-scale border-l-4 border-l-blue-500">
            <CardHeader className="p-3 sm:p-4 md:p-6">
              <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-3">
                <div className="min-w-0">
                  <CardTitle className="text-base sm:text-lg flex items-center space-x-2">
                    <Calendar className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                    <span className="truncate">
                      {appointment.patients?.first_name} {appointment.patients?.last_name}
                    </span>
                  </CardTitle>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-xs sm:text-sm text-gray-600 mt-2">
                    <span className="flex items-center">
                      <Clock className="h-3 w-3 sm:h-4 sm:w-4 mr-1 flex-shrink-0" />
                      <span className="truncate">{formatInTimeZone(appointment.appointment_date, 'Asia/Kolkata', "dd MMM yyyy, hh:mm a")}</span>
                    </span>
                    <span className="flex items-center">
                      <User className="h-3 w-3 sm:h-4 sm:w-4 mr-1 flex-shrink-0" />
                      <span className="truncate">Dr. {appointment.profiles?.full_name}</span>
                    </span>
                  </div>
                </div>
                
                {/* Status badges - stack on mobile */}
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {isAppointmentOverdue(appointment.appointment_date) && appointment.status === "scheduled" && (
                    <Badge variant="destructive" className="animate-pulse text-xs">
                      <AlertTriangle className="h-3 w-3 mr-1" />
                      Overdue
                    </Badge>
                  )}
                  <Badge className={`${getStatusColor(appointment.status)} text-xs`}>
                    {appointment.status}
                  </Badge>
                  {appointment.reminder_sent && (
                    <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200 text-xs">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Sent
                    </Badge>
                  )}
                </div>
              </div>
              
              {/* Action buttons - responsive grid */}
              <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t">
                {!appointment.reminder_sent && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => sendWhatsAppReminder(appointment.id)}
                    className="text-blue-600 border-blue-200 hover:bg-blue-50 text-xs sm:text-sm"
                  >
                    <MessageCircle className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                    <span className="hidden xs:inline">Send</span> Reminder
                  </Button>
                )}
                <Button variant="outline" size="sm" onClick={() => handleEdit(appointment)} className="text-xs sm:text-sm">
                  <Edit className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-1" />
                  <span className="hidden sm:inline">Edit</span>
                </Button>
                {appointment.status === "scheduled" && (
                  <>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => updateAppointmentStatus(appointment.id, "completed")}
                      className="text-green-600 border-green-200 hover:bg-green-50 text-xs sm:text-sm"
                    >
                      <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-1" />
                      <span className="hidden sm:inline">Complete</span>
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => updateAppointmentStatus(appointment.id, "cancelled")}
                      className="text-red-600 border-red-200 hover:bg-red-50 text-xs sm:text-sm"
                    >
                      <span className="hidden sm:inline">Cancel</span>
                      <span className="sm:hidden">✕</span>
                    </Button>
                  </>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 md:p-6 pt-0 sm:pt-0 md:pt-0">
              <div className="space-y-2">
                {appointment.reason_for_visit && (
                  <div>
                    <span className="text-xs sm:text-sm font-medium">Reason:</span>
                    <p className="text-xs sm:text-sm text-gray-600">{appointment.reason_for_visit}</p>
                  </div>
                )}
                {appointment.notes && (
                  <div>
                    <span className="text-xs sm:text-sm font-medium">Notes:</span>
                    <p className="text-xs sm:text-sm text-gray-600">{appointment.notes}</p>
                  </div>
                )}
                <div className="flex flex-col xs:flex-row justify-between items-start xs:items-center gap-1 text-xs sm:text-sm text-gray-500">
                  <span>Duration: {appointment.duration_minutes} min</span>
                  {appointment.reminder_sent && appointment.reminder_sent_at && (
                    <span className="text-green-600">
                      Sent: {new Date(appointment.reminder_sent_at).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredAppointments.length === 0 && !isFetching && (
        <div className="text-center py-6 sm:py-8">
          <p className="text-gray-500 text-sm sm:text-base">No appointments found</p>
        </div>
      )}
    </div>
  );
};