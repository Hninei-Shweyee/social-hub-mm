import { createClient } from "@supabase/supabase-js";

// Service role client — server-only, used for admin operations.
// Intentionally untyped (no Database generic) so updates/inserts
// don't hit the Supabase generic resolution issues with joined queries.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
