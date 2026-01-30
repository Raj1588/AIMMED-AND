import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Users, Calendar, FileText, Pill, Eye, Clock, Plus, UserPlus, CalendarPlus, Activity, TrendingUp, BarChart, PieChart as PieChartIcon, FlaskConical, Crown } from "lucide-react";
import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, PieChart, Cell, LineChart, Line, Tooltip, Legend, Pie } from 'recharts';
import { useToast } from "@/hooks/use-toast";
import { fromZonedTime } from 'date-fns-tz/fromZonedTime';
import { toZonedTime } from 'date-fns-tz/toZonedTime';
import { formatInTimeZone } from 'date-fns-tz/formatInTimeZone';

interface DashboardOverviewProps {
  userProfile: any;
  onNavigateToSubscription?: () => void;
}

export const DashboardOverview = ({ userProfile, onNavigateToSubscription }: DashboardOverviewProps) => {
  const [stats, setStats] = useState({
    totalPatients: 0,
    todaysAppointments: 0,
    totalRecords: 0,
    activePrescriptions: 0,
  });
  const [subscription, setSubscription] = useState<any>(null);
  const [trialDaysRemaining, setTrialDaysRemaining] = useState<number>(0);
  const [todaysAppointments, setTodaysAppointments] = useState<any[]>([]);
  const [selectedPatientHistory, setSelectedPatientHistory] = useState<any[]>([]);
  const [selectedPatientName, setSelectedPatientName] = useState<string>("");
  const [patients, setPatients] = useState<any[]>([]);
  const [labTechnicians, setLabTechnicians] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [appointmentStatusData, setAppointmentStatusData] = useState<any[]>([]);
  const [newPatientForm, setNewPatientForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    date_of_birth: "",
    gender: "",
  });
  const [newAppointmentForm, setNewAppointmentForm] = useState({
    patient_id: "",
    appointment_date: "",
    appointment_time: "",
    reason_for_visit: "",
    duration_minutes: "30",
  });
  
  const [medicalRecordForm, setMedicalRecordForm] = useState({
    patient_id: "",
    chief_complaint: "",
    diagnosis: "",
    treatment_plan: "",
    notes: "",
    follow_up_required: false,
    follow_up_date: "",
    follow_up_notes: "",
  });

  const [prescriptionForm, setPrescriptionForm] = useState({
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

  const [labRequestForm, setLabRequestForm] = useState({
    patient_id: "",
    test_name: "",
    priority: "routine",
    notes: "",
    lab_name: "",
    lab_technician_id: "",
  });
  
  const { toast } = useToast();

  // Debounce timer ref to prevent excessive fetches
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  // Debounced refresh function to batch multiple real-time events
  const debouncedRefresh = useCallback((refreshFn: () => void) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      refreshFn();
    }, 1000); // Wait 1s before refreshing to batch rapid events
  }, []);

  useEffect(() => {
    fetchStats();
    fetchTodaysAppointments();
    fetchPatients();
    fetchLabTechnicians();
    fetchChartData();
    fetchAppointmentStatusData();
    checkSubscriptionStatus();

    // Consolidated real-time subscription - single channel for all tables
    const dashboardChannel = supabase
      .channel('dashboard-realtime')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'appointments'
      }, () => {
        debouncedRefresh(() => {
          fetchStats();
          fetchTodaysAppointments();
        });
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'patients'
      }, () => {
        debouncedRefresh(() => {
          fetchStats();
          fetchPatients();
          fetchChartData();
        });
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'medical_records'
      }, () => {
        debouncedRefresh(fetchStats);
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'prescriptions'
      }, () => {
        debouncedRefresh(fetchStats);
      })
      .subscribe();

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      supabase.removeChannel(dashboardChannel);
    };
  }, [debouncedRefresh]);

  const checkSubscriptionStatus = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (error) throw error;
      
      if (data) {
        // Check if subscription is expired
        const expiryDate = new Date(data.subscription_end_date);
        const now = new Date();
        
        if (expiryDate < now && data.status !== 'expired') {
          // Update status to expired
          await supabase
            .from('subscriptions')
            .update({ status: 'expired' })
            .eq('user_id', user.id);
          
          data.status = 'expired';
        }

        setSubscription(data);
        
        // Calculate days remaining for badge display only
        if (data.status === 'trial') {
          const trialEnd = new Date(data.trial_end_date);
          const daysRemaining = Math.ceil((trialEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
          setTrialDaysRemaining(Math.max(0, daysRemaining));
        }
      }
    } catch (error) {
    }
  };

  const fetchStats = async () => {
    try {
      // Fetch total patients
      const { count: patientsCount } = await supabase
        .from("patients")
        .select("*", { count: "exact", head: true });

      // Fetch today's appointments
      const today = new Date().toISOString().split('T')[0];
      const { count: appointmentsCount } = await supabase
        .from("appointments")
        .select("*", { count: "exact", head: true })
        .gte("appointment_date", today)
        .lt("appointment_date", `${today}T23:59:59`);

      // Fetch total medical records
      const { count: recordsCount } = await supabase
        .from("medical_records")
        .select("*", { count: "exact", head: true });

      // Fetch active prescriptions
      const { count: prescriptionsCount } = await supabase
        .from("prescriptions")
        .select("*", { count: "exact", head: true })
        .eq("status", "active");

      setStats({
        totalPatients: patientsCount || 0,
        todaysAppointments: appointmentsCount || 0,
        totalRecords: recordsCount || 0,
        activePrescriptions: prescriptionsCount || 0,
      });
    } catch (error) {
    }
  };

  const fetchTodaysAppointments = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const { data, error } = await supabase
        .from("appointments")
        .select(`
          *,
          patients!fk_appointments_patient_id (
            first_name,
            last_name
          )
        `)
        .gte("appointment_date", today)
        .lt("appointment_date", `${today}T23:59:59`)
        .eq("status", "scheduled")
        .order("appointment_date", { ascending: true });

      if (error) {
      } else {
        setTodaysAppointments(data || []);
      }
    } catch (error) {
    }
  };

  const fetchPatients = async () => {
    try {
      const { data, error } = await supabase
        .from("patients")
        .select("id, first_name, last_name")
        .order("first_name", { ascending: true });

      if (error) {
      } else {
        setPatients(data || []);
      }
    } catch (error) {
    }
  };

  const fetchLabTechnicians = async () => {
  try {
    const { data, error } = await (supabase as any)
      .rpc('get_user_directory', { _role: 'lab_technician', _only_active: null });

      if (error) {
      } else {
        setLabTechnicians((data as any[]) || []);
      }
    } catch (error) {
    }
  };

  const handleCreatePatient = async () => {
    try {
      const { data, error } = await supabase
        .from("patients")
        .insert([{
          ...newPatientForm,
          created_by: userProfile.user_id,
        }])
        .select()
        .single();

      if (error) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to create patient",
        });
      } else {
        toast({
          title: "Success",
          description: "Patient created successfully",
        });
        setNewPatientForm({
          first_name: "",
          last_name: "",
          email: "",
          phone: "",
          date_of_birth: "",
          gender: "",
        });
        fetchStats();
        fetchPatients();
      }
    } catch (error) {
    }
  };

  const handleCreateAppointment = async () => {
    try {
      // Convert IST input to UTC for storage
      const dateTimeString = `${newAppointmentForm.appointment_date}T${newAppointmentForm.appointment_time}:00`;
      const utcDate = fromZonedTime(dateTimeString, 'Asia/Kolkata');
      
      const { data, error } = await supabase
        .from("appointments")
        .insert([{
          patient_id: newAppointmentForm.patient_id,
          doctor_id: userProfile.user_id,
          appointment_date: utcDate.toISOString(),
          reason_for_visit: newAppointmentForm.reason_for_visit,
          duration_minutes: parseInt(newAppointmentForm.duration_minutes),
          status: "scheduled",
        }])
        .select()
        .single();

      if (error) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to create appointment",
        });
      } else {
        toast({
          title: "Success",
          description: "Appointment scheduled successfully",
        });
        setNewAppointmentForm({
          patient_id: "",
          appointment_date: "",
          appointment_time: "",
          reason_for_visit: "",
          duration_minutes: "30",
        });
        fetchStats();
        fetchTodaysAppointments();
      }
    } catch (error) {
    }
  };

  const handleCreateMedicalRecord = async () => {
    if (!medicalRecordForm.patient_id) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please select a patient",
      });
      return;
    }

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
        title: "Success",
        description: "Medical record created successfully",
      });

      setMedicalRecordForm({
        patient_id: "",
        chief_complaint: "",
        diagnosis: "",
        treatment_plan: "",
        notes: "",
        follow_up_required: false,
        follow_up_date: "",
        follow_up_notes: "",
      });

      fetchStats();
      fetchTodaysAppointments();
      fetchPatients();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to create medical record",
      });
    }
  };

  const handleCreatePrescription = async () => {
    if (!prescriptionForm.patient_id || !prescriptionForm.medication_name) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please select a patient and enter medication name",
      });
      return;
    }

    try {
      const prescriptionData = {
        ...prescriptionForm,
        doctor_id: userProfile.user_id,
        quantity: prescriptionForm.quantity ? parseInt(prescriptionForm.quantity) : null,
        refills: parseInt(prescriptionForm.refills) || 0,
        start_date: prescriptionForm.start_date || null,
        end_date: prescriptionForm.end_date || null,
      };

      const { error } = await supabase
        .from("prescriptions")
        .insert([prescriptionData]);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Prescription created successfully",
      });

      setPrescriptionForm({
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

      fetchStats();
      fetchTodaysAppointments();
      fetchPatients();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to create prescription",
      });
    }
  };

  const handleCreateLabRequest = async () => {
    if (!labRequestForm.patient_id || !labRequestForm.test_name || !labRequestForm.lab_name) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please fill in all required fields",
      });
      return;
    }

    try {
      // Find an available lab technician for the selected lab
      const { data: availableTechs, error: techError } = await supabase
        .rpc('get_available_lab_technicians', { lab_name_param: labRequestForm.lab_name });

      if (techError) throw techError;

      const assignedTechId = availableTechs && availableTechs.length > 0 ? availableTechs[0].technician_id : null;

      const { error } = await supabase
        .from("lab_requests")
        .insert([{
          patient_id: labRequestForm.patient_id,
          test_name: labRequestForm.test_name,
          lab_name: labRequestForm.lab_name,
          priority: labRequestForm.priority,
          notes: labRequestForm.notes || null,
          doctor_id: userProfile.user_id,
          assigned_technician_id: assignedTechId,
        }]);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Lab request created successfully",
      });

      setLabRequestForm({
        patient_id: "",
        test_name: "",
        priority: "routine",
        notes: "",
        lab_name: "",
        lab_technician_id: "",
      });

      fetchStats();
      fetchTodaysAppointments();
      fetchPatients();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to create lab request",
      });
    }
  };

  const fetchPatientMedicalHistory = async (patientId: string, patientName: string) => {
    try {
      const { data, error } = await supabase
        .from("medical_records")
        .select(`
          *,
          profiles!medical_records_doctor_id_fkey (
            full_name
          )
        `)
        .eq("patient_id", patientId)
        .order("visit_date", { ascending: false });

      if (error) {
      } else {
        setSelectedPatientHistory(data || []);
        setSelectedPatientName(patientName);
      }
    } catch (error) {
    }
  };

  const fetchChartData = async () => {
    try {
      // Fetch patient registrations over the last 6 months
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

      const { data, error } = await supabase
        .from("patients")
        .select("created_at")
        .gte("created_at", sixMonthsAgo.toISOString());

      if (error) throw error;

      // Process data for chart
      const monthlyData = [];
      for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthName = date.toLocaleDateString('en-US', { month: 'short' });
        
        const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
        const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
        
        const patientsInMonth = data?.filter(patient => {
          const patientDate = new Date(patient.created_at);
          return patientDate >= monthStart && patientDate <= monthEnd;
        }).length || 0;

        monthlyData.push({
          month: monthName,
          patients: patientsInMonth,
        });
      }

      setChartData(monthlyData);
    } catch (error) {
    }
  };

  const fetchAppointmentStatusData = async () => {
    try {
      const { data, error } = await supabase
        .from("appointments")
        .select("status");

      if (error) throw error;

      const statusCounts = data?.reduce((acc: any, appointment: any) => {
        acc[appointment.status] = (acc[appointment.status] || 0) + 1;
        return acc;
      }, {}) || {};

      const pieData = Object.entries(statusCounts).map(([status, count]) => ({
        name: status.charAt(0).toUpperCase() + status.slice(1),
        value: count,
        color: getStatusColor(status),
      }));

      setAppointmentStatusData(pieData);
    } catch (error) {
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return '#3b82f6';
      case 'completed': return '#22c55e';
      case 'cancelled': return '#ef4444';
      default: return '#64748b';
    }
  };

  const statCards = [
    {
      title: "Total Patients",
      value: stats.totalPatients,
      icon: Users,
      bgColor: "bg-blue-600",
      iconColor: "text-blue-600",
    },
    {
      title: "Today's Appointments",
      value: stats.todaysAppointments,
      icon: Calendar,
      bgColor: "bg-green-600",
      iconColor: "text-green-600",
    },
    {
      title: "Medical Records",
      value: stats.totalRecords,
      icon: FileText,
      bgColor: "bg-purple-600",
      iconColor: "text-purple-600",
    },
    {
      title: "Active Prescriptions",
      value: stats.activePrescriptions,
      icon: Pill,
      bgColor: "bg-orange-600",
      iconColor: "text-orange-600",
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent animate-scale-in">
          Dashboard Overview
        </h1>
        <p className="text-lg text-muted-foreground">Welcome to your medical practice dashboard</p>
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Activity className="h-4 w-4" />
          <span>Real-time updates</span>
          <TrendingUp className="h-4 w-4" />
        </div>
      </div>


      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className={`${stat.bgColor} text-white border-0 hover-scale transition-all duration-300 shadow-lg hover:shadow-xl`} style={{animationDelay: `${index * 0.1}s`}}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-white">{stat.title}</CardTitle>
                <Icon className="h-5 w-5 text-white animate-pulse" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-white">{stat.value}</div>
                <div className="text-xs text-white/80 mt-1">Updated now</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <Card className="shadow-lg border-0 bg-gradient-to-br from-white to-gray-50 hover-scale animate-slide-in-right">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50">
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-blue-600" />
              Activity & Appointments
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <Tabs defaultValue="recent" className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-gray-100">
                <TabsTrigger value="recent" className="data-[state=active]:bg-white">Recent Activity</TabsTrigger>
                <TabsTrigger value="appointments" className="data-[state=active]:bg-white">Today's Appointments</TabsTrigger>
              </TabsList>
              
              <TabsContent value="recent" className="space-y-4 mt-6 animate-fade-in">
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-700 mb-3">
                    Welcome to your AIMMED dashboard. Here you can manage patients, appointments, medical records, and more.
                  </p>
                  <div className="text-sm space-y-3">
                    <div className="flex justify-between py-2 px-3 bg-white rounded border-l-4 border-blue-500 animate-fade-in hover-scale">
                      <span>Role:</span>
                      <span className="font-medium capitalize text-blue-600">{userProfile?.role || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between py-2 px-3 bg-white rounded border-l-4 border-purple-500 animate-fade-in hover-scale" style={{animationDelay: '0.1s'}}>
                      <span>Specialization:</span>
                      <span className="font-medium text-purple-600">{userProfile?.specialization || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between py-2 px-3 bg-white rounded border-l-4 border-green-500 animate-fade-in hover-scale" style={{animationDelay: '0.2s'}}>
                      <span>License:</span>
                      <span className="font-medium text-green-600">{userProfile?.license_number || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="appointments" className="space-y-3 mt-6 animate-fade-in">
                {todaysAppointments.length > 0 ? (
                  <div className="space-y-3">
                    {todaysAppointments.map((appointment, index) => (
                      <div key={appointment.id} className="border rounded-lg p-4 space-y-2 bg-gradient-to-r from-gray-50 to-blue-50 hover:shadow-md transition-all duration-200" style={{animationDelay: `${index * 0.1}s`}}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Clock className="h-4 w-4 text-blue-600" />
                            <span className="font-medium">
                              {appointment.patients?.first_name} {appointment.patients?.last_name}
                            </span>
                          </div>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                variant="outline" 
                                size="sm"
                                className="hover-scale"
                                onClick={() => fetchPatientMedicalHistory(
                                  appointment.patient_id, 
                                  `${appointment.patients?.first_name} ${appointment.patients?.last_name}`
                                )}
                              >
                                <Eye className="h-3 w-3 mr-1" />
                                History
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle>Medical History - {selectedPatientName}</DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4">
                                {selectedPatientHistory.length > 0 ? (
                                  selectedPatientHistory.map((record) => (
                                    <div key={record.id} className="border rounded-lg p-4 space-y-2">
                                      <div className="flex justify-between items-start">
                                        <div>
                                          <p className="font-medium">
                                            {new Date(record.visit_date).toLocaleDateString()}
                                          </p>
                                          <p className="text-sm text-gray-600">
                                            Dr. {record.profiles?.full_name || 'Unknown'}
                                          </p>
                                        </div>
                                      </div>
                                      <div className="space-y-1">
                                        {record.chief_complaint && (
                                          <p><strong>Chief Complaint:</strong> {record.chief_complaint}</p>
                                        )}
                                        {record.diagnosis && (
                                          <p><strong>Diagnosis:</strong> {record.diagnosis}</p>
                                        )}
                                        {record.treatment_plan && (
                                          <p><strong>Treatment:</strong> {record.treatment_plan}</p>
                                        )}
                                        {record.notes && (
                                          <p><strong>Notes:</strong> {record.notes}</p>
                                        )}
                                      </div>
                                    </div>
                                  ))
                                ) : (
                                  <p className="text-gray-600">No medical history found for this patient.</p>
                                )}
                              </div>
                            </DialogContent>
                          </Dialog>
                        </div>
                        <div className="text-sm">
                          <p className="text-gray-600">
                            <strong>Time:</strong> {formatInTimeZone(appointment.appointment_date, 'Asia/Kolkata', 'hh:mm a')}
                          </p>
                          {appointment.reason_for_visit && (
                            <p className="text-gray-600">
                              <strong>Reason:</strong> {appointment.reason_for_visit}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600">No appointments scheduled for today.</p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-0 bg-gradient-to-br from-white to-gray-50 hover-scale">
          <CardHeader className="bg-gradient-to-r from-green-50 to-blue-50">
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-green-600" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <p className="text-sm text-muted-foreground">
              Quick access to common tasks:
            </p>
            
            <div className="space-y-3">
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="w-full justify-start gap-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 hover-scale" size="lg">
                    <UserPlus className="h-5 w-5" />
                    Add New Patient
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Add New Patient</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="first_name">First Name</Label>
                        <Input
                          id="first_name"
                          value={newPatientForm.first_name}
                          onChange={(e) => setNewPatientForm({...newPatientForm, first_name: e.target.value})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="last_name">Last Name</Label>
                        <Input
                          id="last_name"
                          value={newPatientForm.last_name}
                          onChange={(e) => setNewPatientForm({...newPatientForm, last_name: e.target.value})}
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={newPatientForm.email}
                        onChange={(e) => setNewPatientForm({...newPatientForm, email: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone</Label>
                      <Input
                        id="phone"
                        value={newPatientForm.phone}
                        onChange={(e) => setNewPatientForm({...newPatientForm, phone: e.target.value})}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="date_of_birth">Date of Birth</Label>
                        <Input
                          id="date_of_birth"
                          type="date"
                          value={newPatientForm.date_of_birth}
                          onChange={(e) => setNewPatientForm({...newPatientForm, date_of_birth: e.target.value})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="gender">Gender</Label>
                        <Select value={newPatientForm.gender} onValueChange={(value) => setNewPatientForm({...newPatientForm, gender: value})}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="female">Female</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <Button onClick={handleCreatePatient} className="w-full">
                      Create Patient
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full justify-start gap-3 border-green-600 text-green-600 hover:bg-green-50 hover-scale" size="lg">
                    <CalendarPlus className="h-5 w-5" />
                    Schedule Appointment
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Schedule Appointment</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="patient_select">Patient</Label>
                      <Select value={newAppointmentForm.patient_id} onValueChange={(value) => setNewAppointmentForm({...newAppointmentForm, patient_id: value})}>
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
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="appointment_date">Date</Label>
                        <Input
                          id="appointment_date"
                          type="date"
                          value={newAppointmentForm.appointment_date}
                          onChange={(e) => setNewAppointmentForm({...newAppointmentForm, appointment_date: e.target.value})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="appointment_time">Time</Label>
                        <Input
                          id="appointment_time"
                          type="time"
                          value={newAppointmentForm.appointment_time}
                          onChange={(e) => setNewAppointmentForm({...newAppointmentForm, appointment_time: e.target.value})}
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="reason">Reason for Visit</Label>
                      <Textarea
                        id="reason"
                        value={newAppointmentForm.reason_for_visit}
                        onChange={(e) => setNewAppointmentForm({...newAppointmentForm, reason_for_visit: e.target.value})}
                        rows={3}
                      />
                    </div>
                    <div>
                      <Label htmlFor="duration">Duration (minutes)</Label>
                      <Select value={newAppointmentForm.duration_minutes} onValueChange={(value) => setNewAppointmentForm({...newAppointmentForm, duration_minutes: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="15">15 minutes</SelectItem>
                          <SelectItem value="30">30 minutes</SelectItem>
                          <SelectItem value="45">45 minutes</SelectItem>
                          <SelectItem value="60">1 hour</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button onClick={handleCreateAppointment} className="w-full">
                      Schedule Appointment
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              {/* Quick Actions as Individual Buttons with Animations */}
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full justify-start gap-3 border-purple-600 text-purple-600 hover:bg-purple-50 hover-scale animate-fade-in" size="lg" style={{animationDelay: '0.1s'}}>
                    <FileText className="h-5 w-5" />
                    Create Medical Record
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto animate-scale-in">
                  <DialogHeader>
                    <DialogTitle>Create Medical Record</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="mr_patient_select">Patient</Label>
                      <Select value={medicalRecordForm.patient_id} onValueChange={(value) => setMedicalRecordForm({...medicalRecordForm, patient_id: value})}>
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
                        value={medicalRecordForm.chief_complaint}
                        onChange={(e) => setMedicalRecordForm({...medicalRecordForm, chief_complaint: e.target.value})}
                        placeholder="Patient's main concern or reason for visit"
                        rows={2}
                      />
                    </div>

                    <div>
                      <Label htmlFor="diagnosis">Diagnosis</Label>
                      <Textarea
                        id="diagnosis"
                        value={medicalRecordForm.diagnosis}
                        onChange={(e) => setMedicalRecordForm({...medicalRecordForm, diagnosis: e.target.value})}
                        placeholder="Medical diagnosis"
                        rows={4}
                      />
                    </div>

                    <div>
                      <Label htmlFor="treatment_plan">Treatment Plan</Label>
                      <Textarea
                        id="treatment_plan"
                        value={medicalRecordForm.treatment_plan}
                        onChange={(e) => setMedicalRecordForm({...medicalRecordForm, treatment_plan: e.target.value})}
                        placeholder="Recommended treatment and care plan"
                        rows={3}
                      />
                    </div>

                    <div>
                      <Label htmlFor="notes">Additional Notes</Label>
                      <Textarea
                        id="notes"
                        value={medicalRecordForm.notes}
                        onChange={(e) => setMedicalRecordForm({...medicalRecordForm, notes: e.target.value})}
                        placeholder="Any additional observations or notes"
                        rows={3}
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="follow_up_required"
                          checked={medicalRecordForm.follow_up_required}
                          onChange={(e) => setMedicalRecordForm({...medicalRecordForm, follow_up_required: e.target.checked})}
                        />
                        <Label htmlFor="follow_up_required">Follow-up Required</Label>
                      </div>
                      {medicalRecordForm.follow_up_required && (
                        <>
                          <div>
                            <Label htmlFor="follow_up_date">Follow-up Date</Label>
                            <Input
                              id="follow_up_date"
                              type="date"
                              value={medicalRecordForm.follow_up_date}
                              onChange={(e) => setMedicalRecordForm({...medicalRecordForm, follow_up_date: e.target.value})}
                            />
                          </div>
                          <div>
                            <Label htmlFor="follow_up_notes">Follow-up Notes</Label>
                            <Input
                              id="follow_up_notes"
                              value={medicalRecordForm.follow_up_notes}
                              onChange={(e) => setMedicalRecordForm({...medicalRecordForm, follow_up_notes: e.target.value})}
                              placeholder="Follow-up instructions"
                            />
                          </div>
                        </>
                      )}
                    </div>

                    <Button onClick={handleCreateMedicalRecord} className="w-full">
                      Create Medical Record
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full justify-start gap-3 border-orange-600 text-orange-600 hover:bg-orange-50 hover-scale animate-fade-in" size="lg" style={{animationDelay: '0.2s'}}>
                    <Pill className="h-5 w-5" />
                    Write Prescription
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto animate-scale-in">
                  <DialogHeader>
                    <DialogTitle>Create New Prescription</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="presc_patient_select">Patient</Label>
                      <Select value={prescriptionForm.patient_id} onValueChange={(value) => setPrescriptionForm({...prescriptionForm, patient_id: value})}>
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
                      <Input
                        id="medication_name"
                        value={prescriptionForm.medication_name}
                        onChange={(e) => setPrescriptionForm({...prescriptionForm, medication_name: e.target.value})}
                        placeholder="Search from Indian medicine database..."
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="dosage">Dosage</Label>
                        <Input
                          id="dosage"
                          value={prescriptionForm.dosage}
                          onChange={(e) => setPrescriptionForm({...prescriptionForm, dosage: e.target.value})}
                          placeholder="e.g., 500mg"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="frequency">Frequency</Label>
                        <Input
                          id="frequency"
                          value={prescriptionForm.frequency}
                          onChange={(e) => setPrescriptionForm({...prescriptionForm, frequency: e.target.value})}
                          placeholder="e.g., Twice daily"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="quantity">Quantity</Label>
                        <Input
                          id="quantity"
                          type="number"
                          value={prescriptionForm.quantity}
                          onChange={(e) => setPrescriptionForm({...prescriptionForm, quantity: e.target.value})}
                          placeholder="e.g., 10"
                        />
                      </div>
                      <div>
                        <Label htmlFor="duration">Duration</Label>
                        <Input
                          id="duration"
                          value={prescriptionForm.duration}
                          onChange={(e) => setPrescriptionForm({...prescriptionForm, duration: e.target.value})}
                          placeholder="e.g., 7 days"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="start_date">Start Date</Label>
                        <Input
                          id="start_date"
                          type="date"
                          value={prescriptionForm.start_date}
                          onChange={(e) => setPrescriptionForm({...prescriptionForm, start_date: e.target.value})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="end_date">End Date</Label>
                        <Input
                          id="end_date"
                          type="date"
                          value={prescriptionForm.end_date}
                          onChange={(e) => setPrescriptionForm({...prescriptionForm, end_date: e.target.value})}
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="instructions">Instructions</Label>
                      <Textarea
                        id="instructions"
                        value={prescriptionForm.instructions}
                        onChange={(e) => setPrescriptionForm({...prescriptionForm, instructions: e.target.value})}
                        placeholder="Special instructions for taking the medication"
                        rows={3}
                      />
                    </div>

                    <Button onClick={handleCreatePrescription} className="w-full">
                      Create Prescription
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full justify-start gap-3 border-teal-600 text-teal-600 hover:bg-teal-50 hover-scale animate-fade-in" size="lg" style={{animationDelay: '0.3s'}}>
                    <FlaskConical className="h-5 w-5" />
                    New Lab Request
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl animate-scale-in">
                  <DialogHeader>
                    <DialogTitle>Create New Lab Request</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="lab_patient_select">Patient</Label>
                      <Select value={labRequestForm.patient_id} onValueChange={(value) => setLabRequestForm({...labRequestForm, patient_id: value})}>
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
                      <Label htmlFor="test_name">Test Name</Label>
                      <Input
                        id="test_name"
                        value={labRequestForm.test_name}
                        onChange={(e) => setLabRequestForm({...labRequestForm, test_name: e.target.value})}
                        placeholder="e.g., Complete Blood Count, X-Ray Chest"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="lab_name">Laboratory</Label>
                      <Select value={labRequestForm.lab_name} onValueChange={(value) => setLabRequestForm({...labRequestForm, lab_name: value})}>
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
                      <Select value={labRequestForm.lab_technician_id} onValueChange={(value) => setLabRequestForm({...labRequestForm, lab_technician_id: value})}>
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
                      <Select value={labRequestForm.priority} onValueChange={(value) => setLabRequestForm({...labRequestForm, priority: value})}>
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
                        value={labRequestForm.notes}
                        onChange={(e) => setLabRequestForm({...labRequestForm, notes: e.target.value})}
                        placeholder="Additional instructions or notes"
                        rows={3}
                      />
                    </div>

                    <Button onClick={handleCreateLabRequest} className="w-full">
                      Submit Lab Request
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section - Now placed after Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="shadow-lg border-0 bg-gradient-to-br from-white to-blue-50 hover-scale animate-slide-in-right" style={{animationDelay: '0.3s'}}>
          <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50">
            <CardTitle className="flex items-center gap-2">
              <BarChart className="h-5 w-5 text-blue-600" />
              Patient Registrations (Last 6 Months)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <ResponsiveContainer width="100%" height={250}>
              <RechartsBarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#f8fafc', 
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px'
                  }} 
                />
                <Bar dataKey="patients" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </RechartsBarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-0 bg-gradient-to-br from-white to-green-50 hover-scale animate-slide-in-right" style={{animationDelay: '0.4s'}}>
          <CardHeader className="bg-gradient-to-r from-green-50 to-blue-50">
            <CardTitle className="flex items-center gap-2">
              <PieChartIcon className="h-5 w-5 text-green-600" />
              Appointment Status Distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={appointmentStatusData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                >
                  {appointmentStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#f8fafc', 
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px'
                  }} 
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardOverview;