import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;

    // Get authorization header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Missing authorization header' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create client with user's token
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    // Parse URL and query parameters
    const url = new URL(req.url);
    const pathParts = url.pathname.split('/').filter(Boolean);
    const endpoint = pathParts[pathParts.length - 1]; // e.g., 'patients', 'appointments', 'all'

    // Extract filter parameters
    const date = url.searchParams.get('date');
    const startDate = url.searchParams.get('start_date');
    const endDate = url.searchParams.get('end_date');
    const month = url.searchParams.get('month');
    const year = url.searchParams.get('year');
    const userId = url.searchParams.get('user_id');

    // Build parameters object
    const params: Record<string, unknown> = {};
    if (date) params.p_date = date;
    if (startDate) params.p_start_date = startDate;
    if (endDate) params.p_end_date = endDate;
    if (month) params.p_month = parseInt(month);
    if (year) params.p_year = parseInt(year);
    if (userId) params.p_user_id = userId;

    let data;
    let error;

    // Route to appropriate function based on endpoint
    if (endpoint === 'patients') {
      const result = await supabase.rpc('get_patient_analytics', params);
      data = result.data;
      error = result.error;
    } else if (endpoint === 'appointments') {
      const result = await supabase.rpc('get_appointment_analytics', params);
      data = result.data;
      error = result.error;
    } else {
      // Default: get all analytics
      const result = await supabase.rpc('get_admin_analytics', params);
      data = result.data;
      error = result.error;
    }

    if (error) {
      console.error('Analytics error:', error);
      const statusCode = error.message.includes('Access denied') ? 403 : 500;
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: statusCode, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify(data),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('Unexpected error:', err);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
