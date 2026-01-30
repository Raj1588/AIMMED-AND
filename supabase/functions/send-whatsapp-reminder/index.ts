import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.53.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const whatsappAccessToken = Deno.env.get("WHATSAPP_ACCESS_TOKEN")!;
const whatsappPhoneNumberId = Deno.env.get("WHATSAPP_PHONE_NUMBER_ID")!;
const whatsappTemplateName = Deno.env.get("WHATSAPP_TEMPLATE_NAME") || "appointment_reminder";
const whatsappTemplateLanguage = Deno.env.get("WHATSAPP_TEMPLATE_LANGUAGE") || "en";

const supabase = createClient(supabaseUrl, supabaseServiceKey);

interface AppointmentReminder {
  id: string;
  patient_id: string;
  appointment_date: string;
  reason_for_visit?: string;
  patients: {
    first_name: string;
    last_name: string;
    phone: string;
  };
  profiles: {
    full_name: string;
  };
}

async function sendWhatsAppTemplate(
  phoneNumber: string,
  patientName: string,
  doctorName: string,
  appointmentDate: string,
  appointmentTime: string,
  retryCount = 0
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const maxRetries = 3;
  
  try {
    const cleanPhone = phoneNumber.replace(/\D/g, '').replace(/^0+/, '');
    const formattedPhone = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`;
    
    // Simplified language code - just use 'en' as Meta requires exact match
    const languageCode = 'en';

    const response = await fetch(
      `https://graph.facebook.com/v21.0/${whatsappPhoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${whatsappAccessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: formattedPhone,
          type: "template",
          template: {
            name: whatsappTemplateName,
            language: { code: languageCode },
            components: [
              {
                type: "body",
                parameters: [
                  { type: "text", text: patientName },
                  { type: "text", text: doctorName },
                  { type: "text", text: appointmentDate },
                  { type: "text", text: appointmentTime }
                ]
              }
            ]
          }
        }),
      }
    );

    const result = await response.json();

    if (response.ok && result.messages) {
      return { 
        success: true, 
        messageId: result.messages[0]?.id 
      };
    }

    // Retry on network/temporary errors
    const errCode = result?.error?.code;
    const isRetryable = [1, 2, 4, 130429, 131048].includes(errCode);
    
    if (isRetryable && retryCount < maxRetries) {
      await new Promise(resolve => setTimeout(resolve, 2000 * (retryCount + 1)));
      return sendWhatsAppTemplate(phoneNumber, patientName, doctorName, appointmentDate, appointmentTime, retryCount + 1);
    }

    return { 
      success: false, 
      error: `${result?.error?.message || 'Unknown error'} (Code: ${errCode})` 
    };
  } catch (error: any) {
    if (retryCount < maxRetries) {
      await new Promise(resolve => setTimeout(resolve, 2000 * (retryCount + 1)));
      return sendWhatsAppTemplate(phoneNumber, patientName, doctorName, appointmentDate, appointmentTime, retryCount + 1);
    }
    return { success: false, error: error.message };
  }
}

function formatAppointmentDetails(appointment: AppointmentReminder): { date: string; time: string } {
  // Convert to IST using timeZone option (no manual offset needed)
  const appointmentDate = new Date(appointment.appointment_date);
  
  const formattedDate = appointmentDate.toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Kolkata'
  });
  
  const formattedTime = appointmentDate.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata'
  });

  return { date: formattedDate, time: formattedTime };
}

serve(async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { appointmentId } = await req.json();

    if (!appointmentId) {
      return new Response(
        JSON.stringify({ error: "Appointment ID is required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Fetch appointment details
    const { data: appointment, error: fetchError } = await supabase
      .from("appointments")
      .select(`
        *,
        patients (first_name, last_name, phone)
      `)
      .eq("id", appointmentId)
      .single();
    
    // Fetch doctor profile separately
    let doctorProfile = null;
    if (appointment) {
      const { data: doctor } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("user_id", appointment.doctor_id)
        .single();
      doctorProfile = doctor;
    }

    if (fetchError || !appointment) {
      console.error("Error fetching appointment:", fetchError);
      return new Response(
        JSON.stringify({ error: "Appointment not found" }),
        {
          status: 404,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Check if reminder already sent
    if (appointment.reminder_sent) {
      return new Response(
        JSON.stringify({ message: "Reminder already sent" }),
        {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Check if patient has phone number
    if (!appointment.patients?.phone) {
      console.error("Patient phone number not available");
      return new Response(
        JSON.stringify({ error: "Patient phone number not available" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Prepare appointment details
    const appointmentWithDoctor = {
      ...appointment,
      profiles: doctorProfile
    };
    
    const { date, time } = formatAppointmentDetails(appointmentWithDoctor as AppointmentReminder);
    const patientName = `${appointment.patients.first_name} ${appointment.patients.last_name}`;
    const doctorName = doctorProfile?.full_name || 'Unknown';

    // Send WhatsApp template message
    const result = await sendWhatsAppTemplate(
      appointment.patients.phone,
      patientName,
      doctorName,
      date,
      time
    );

    if (!result.success) {
      return new Response(
        JSON.stringify({ 
          error: "Failed to send reminder", 
          details: result.error,
          hint: "Check that your template is approved in Meta Business Manager and matches the expected format"
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Update reminder status in database
    const { error: updateError } = await supabase
      .from("appointments")
      .update({
        reminder_sent: true,
        reminder_sent_at: new Date().toISOString()
      })
      .eq("id", appointmentId);

    if (updateError) {
      return new Response(
        JSON.stringify({ 
          warning: "Reminder sent but failed to update database",
          messageId: result.messageId 
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    return new Response(
      JSON.stringify({ 
        success: true,
        message: "Reminder sent successfully",
        messageId: result.messageId,
        phoneNumber: appointment.patients.phone,
        templateName: whatsappTemplateName
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );

  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
});
