import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    if (req.method === 'POST') {
      const { prescriptionId, action } = await req.json();

      if (!prescriptionId) {
        return new Response(
          JSON.stringify({ error: 'Prescription ID is required' }),
          { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      // Fetch prescription details with doctor's API credentials
      const { data: prescription, error: prescError } = await supabaseClient
        .from('prescriptions')
        .select(`
          *,
          patients!prescriptions_patient_id_fkey (first_name, last_name, phone),
          profiles!prescriptions_doctor_id_fkey (full_name, medical_store_api_key, medical_store_api_url, hospital_name)
        `)
        .eq('id', prescriptionId)
        .single();

      if (prescError) {
        console.error('Error fetching prescription:', prescError);
        return new Response(
          JSON.stringify({ error: 'Failed to fetch prescription' }),
          { 
            status: 500, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      // Check if doctor has configured their medical store API credentials
      const doctorApiKey = prescription.profiles.medical_store_api_key;
      const doctorApiUrl = prescription.profiles.medical_store_api_url;
      
      if (!doctorApiKey || !doctorApiUrl) {
        return new Response(
          JSON.stringify({ 
            error: 'Medical store API credentials not configured. Please update your profile settings with both API key and endpoint URL.',
            requiresSetup: true 
          }),
          { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      // Medical store API integration using doctor's individual credentials
      const medicalStoreData = {
        prescription_id: prescriptionId,
        medication_name: prescription.medication_name,
        dosage: prescription.dosage,
        quantity: prescription.quantity,
        patient_name: `${prescription.patients.first_name} ${prescription.patients.last_name}`,
        patient_phone: prescription.patients.phone,
        doctor_name: prescription.profiles.full_name,
        hospital_name: prescription.profiles.hospital_name,
        prescribed_date: prescription.prescribed_date,
        action: action || 'create_order'
      };

      console.log('Syncing prescription to medical store:', doctorApiUrl);

      let medicalStoreResponse;
      
      try {
        // Call the doctor's configured medical store API
        const apiResponse = await fetch(doctorApiUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${doctorApiKey}`,
            'Content-Type': 'application/json',
            'X-API-Key': doctorApiKey // Some APIs use this header instead
          },
          body: JSON.stringify(medicalStoreData)
        });

        if (!apiResponse.ok) {
          const errorText = await apiResponse.text();
          console.error('Medical store API error:', errorText);
          throw new Error(`Medical store API returned ${apiResponse.status}: ${errorText}`);
        }

        medicalStoreResponse = await apiResponse.json();
        medicalStoreResponse.success = true;
        medicalStoreResponse.hospital = prescription.profiles.hospital_name;
        
      } catch (apiError) {
        console.error('Failed to call medical store API:', apiError);
        return new Response(
          JSON.stringify({ 
            error: `Failed to sync with medical store: ${apiError.message}`,
            details: 'Please verify your API URL and key are correct.'
          }),
          { 
            status: 500, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      // Log the sync in our database
      const { error: logError } = await supabaseClient
        .from('prescription_sync_logs')
        .insert([{
          prescription_id: prescriptionId,
          medical_store_order_id: medicalStoreResponse.order_id || `ORD_${Date.now()}`,
          sync_status: medicalStoreResponse.status || 'synced',
          sync_response: medicalStoreResponse,
          synced_at: new Date().toISOString()
        }]);

      if (logError) {
        console.error('Error logging sync:', logError);
      }

      return new Response(
        JSON.stringify(medicalStoreResponse),
        { 
          status: 200, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    if (req.method === 'GET') {
      // Get sync status for a prescription
      const url = new URL(req.url);
      const prescriptionId = url.searchParams.get('prescriptionId');

      if (!prescriptionId) {
        return new Response(
          JSON.stringify({ error: 'Prescription ID is required' }),
          { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      const { data: syncLogs, error: logError } = await supabaseClient
        .from('prescription_sync_logs')
        .select('*')
        .eq('prescription_id', prescriptionId)
        .order('synced_at', { ascending: false })
        .limit(1);

      if (logError) {
        console.error('Error fetching sync logs:', logError);
        return new Response(
          JSON.stringify({ error: 'Failed to fetch sync status' }),
          { 
            status: 500, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      return new Response(
        JSON.stringify({ 
          prescription_id: prescriptionId,
          sync_status: syncLogs?.[0] || null
        }),
        { 
          status: 200, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { 
        status: 405, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Function error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});