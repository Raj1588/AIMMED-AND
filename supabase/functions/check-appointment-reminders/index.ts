import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.53.0";
import { addHours } from "https://esm.sh/date-fns@3.6.0/addHours";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const now = new Date();

    // Send reminders for any appointments happening within the next 24 hours.
    // This also covers appointments created less than 24h in advance (they still get a reminder ASAP).
    const windowStartUTC = now;
    const windowEndUTC = addHours(now, 24);

    const { data: appointments, error } = await supabase
      .from("appointments")
      .select(`
        id,
        appointment_date,
        reminder_sent,
        status,
        patients:patients!fk_appointments_patient_id (first_name, last_name, phone)
      `)
      .gte("appointment_date", windowStartUTC.toISOString())
      .lt("appointment_date", windowEndUTC.toISOString())
      .or('reminder_sent.is.null,reminder_sent.eq.false')
      .in("status", ["scheduled", "confirmed"]);

    if (error) {
      return new Response(
        JSON.stringify({ error: "Failed to fetch appointments", details: error.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const appointmentsWithPhone = (appointments || []).filter((a) => a.patients?.phone);

    if (appointmentsWithPhone.length === 0) {
      return new Response(
        JSON.stringify({
          message: "No appointments need reminders",
          checkedWindow: {
            start: windowStartUTC.toISOString(),
            end: windowEndUTC.toISOString(),
          },
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const results = [];
    for (const appointment of appointmentsWithPhone) {
      try {
        const { data: reminderResult, error: invokeError } = await supabase.functions.invoke(
          "send-whatsapp-reminder",
          {
            body: { appointmentId: appointment.id }
          }
        );

        const success = !invokeError && (reminderResult?.success ?? true);

        results.push({
          appointmentId: appointment.id,
          appointmentDate: appointment.appointment_date,
          patientName: `${appointment.patients.first_name} ${appointment.patients.last_name}`,
          phone: appointment.patients.phone,
          success,
          result: reminderResult || (invokeError ? { error: invokeError.message } : null)
        });
        
      } catch (error: any) {
        results.push({
          appointmentId: appointment.id,
          patientName: `${appointment.patients.first_name} ${appointment.patients.last_name}`,
          success: false,
          error: error.message
        });
      }
    }

    const successCount = results.filter(r => r.success).length;

    return new Response(
      JSON.stringify({
        message: `Processed ${results.length} appointment reminders (${successCount} successful)`,
        checkedWindow: {
          start: windowStartUTC.toISOString(),
          end: windowEndUTC.toISOString(),
        },
        results,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});