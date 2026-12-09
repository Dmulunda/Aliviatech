// Minimal connection to the AliviaTech database (same Supabase project as
// the church app, so chats and requests arrive in Site Admin → AliviaTech).
// The page only calls public functions, so a small fetch wrapper is enough:
// supabase.rpc(name, args) → { data, error }, like supabase-js.
const SUPABASE_URL = 'https://ezrwmplohjvttwosqvrn.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV6cndtcGxvaGp2dHR3b3NxdnJuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY4MzkxMjksImV4cCI6MjEwMjQxNTEyOX0.YzGP5gfb0GhGNGRylK4g_lBH4-mERiOmClqCQ_UrO_M';

async function rpc(fn, args) {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(args || {}),
    });
    const text = await res.text();
    const body = text ? JSON.parse(text) : null;
    if (!res.ok) return { data: null, error: body || { message: `HTTP ${res.status}` } };
    return { data: body, error: null };
  } catch (error) {
    return { data: null, error };
  }
}

export const supabase = { rpc };
