import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Bell, CheckCircle, XCircle, Clock, Calendar, User } from "lucide-react";
import { formatInTimeZone } from 'date-fns-tz/formatInTimeZone';

interface ReminderHistoryProps {
  userProfile: any;
}

export const ReminderHistory = ({ userProfile }: ReminderHistoryProps) => {
  const [reminders, setReminders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchReminderHistory();
  }, []);

  const fetchReminderHistory = async () => {
    try {
      const { data, error } = await supabase
        .from("appointments")
        .select(`
          id,
          appointment_date,
          reminder_sent,
          reminder_sent_at,
          patients!fk_appointments_patient_id (
            first_name,
            last_name,
            phone
          )
        `)
        .order("appointment_date", { ascending: false })
        .limit(50);

      if (error) throw error;
      setReminders(data || []);
    } catch (error) {
      console.error("Error fetching reminder history:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch reminder history",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (reminder: any) => {
    if (reminder.reminder_sent) {
      return (
        <Badge variant="default" className="bg-green-100 text-green-800 hover:bg-green-200">
          <CheckCircle className="w-3 h-3 mr-1" />
          Sent
        </Badge>
      );
    } else {
      // Check if appointment date has passed
      const appointmentDate = new Date(reminder.appointment_date);
      const now = new Date();
      
      if (appointmentDate < now) {
        return (
          <Badge variant="destructive" className="bg-red-100 text-red-800 hover:bg-red-200">
            <XCircle className="w-3 h-3 mr-1" />
            Failed
          </Badge>
        );
      } else {
        return (
          <Badge variant="outline" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center space-x-3">
        <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-lg">
          <Bell className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Reminder History
          </h1>
          <p className="text-gray-600">Track appointment reminder status and delivery</p>
        </div>
      </div>

      <div className="grid gap-4">
        {reminders.length > 0 ? (
          reminders.map((reminder, index) => (
            <Card 
              key={reminder.id} 
              className="card-enhanced animate-scale-in hover-scale border-l-4 border-l-blue-500"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <User className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">
                        {reminder.patients?.first_name} {reminder.patients?.last_name}
                      </CardTitle>
                      <p className="text-sm text-gray-600 flex items-center mt-1">
                        <Calendar className="h-3 w-3 mr-1" />
                        {formatInTimeZone(reminder.appointment_date, 'Asia/Kolkata', "dd MMMM yyyy 'at' hh:mm a")}
                      </p>
                    </div>
                  </div>
                  {getStatusBadge(reminder)}
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="space-y-1">
                    <span className="font-medium text-gray-700">Patient Phone:</span>
                    <p className="text-gray-600">{reminder.patients?.phone || "N/A"}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="font-medium text-gray-700">Reminder Status:</span>
                    <p className="text-gray-600">
                      {reminder.reminder_sent ? "Successfully sent" : "Not sent"}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="font-medium text-gray-700">Sent At:</span>
                    <p className="text-gray-600">
                      {reminder.reminder_sent_at 
                        ? formatInTimeZone(reminder.reminder_sent_at, 'Asia/Kolkata', "dd MMM yyyy, hh:mm a")
                        : "N/A"
                      }
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="card-enhanced glass-effect text-center py-12">
            <CardContent>
              <Bell className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Reminder History</h3>
              <p className="text-gray-600">
                Appointment reminders will appear here once they are processed.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};