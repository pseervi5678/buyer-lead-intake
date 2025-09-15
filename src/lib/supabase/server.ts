import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function getServerSupabase() {
	if (!supabaseUrl || !supabaseServiceRoleKey) {
		throw new Error(
			"Supabase env vars missing. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
		);
	}

	return createClient(supabaseUrl, supabaseServiceRoleKey, {
		auth: { persistSession: false },
	});
}


