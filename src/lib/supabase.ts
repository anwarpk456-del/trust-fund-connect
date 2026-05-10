import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://vfdyatovpxgeovwnkfvb.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_rcirjVG1sQEXjlh3ZiuJDQ_HeoSt3h0";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});