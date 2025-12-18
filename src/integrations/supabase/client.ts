import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://rncuolswuazpeuiwfxnu.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJuY3VvbHN3dWF6cGV1aXdmeG51Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMxNDIxOTgsImV4cCI6MjA3ODcxODE5OH0.8bREZIWxf8aGNQ7oQIekykJf2DhViP0ZIn4CSuq1zLw'

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Import the supabase client like this:
// For React:
// import { supabase } from "@/integrations/supabase/client";
// For React Native:
// import { supabase } from "@/src/integrations/supabase/client";
