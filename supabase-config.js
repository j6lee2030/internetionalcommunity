// Replace with your Supabase project URL and anon key from Dashboard > Settings > API
const SUPABASE_URL = 'https://YOUR_PROJECT.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY';

const supabase = typeof window !== 'undefined' && SUPABASE_URL && SUPABASE_ANON_KEY && !SUPABASE_URL.includes('YOUR_PROJECT')
  ? window.supabase?.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;
