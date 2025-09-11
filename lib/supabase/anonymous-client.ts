import { createClient } from '@supabase/supabase-js'

// This client is for unauthenticated access to public data.
// It doesn't use the 'cookies' helper from Next.js and thus avoids
// the dynamic rendering issues on pages with public data.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)
