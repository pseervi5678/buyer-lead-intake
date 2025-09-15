import { NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase/server";

export async function GET() {
	const supabase = getServerSupabase();
	const { data, error } = await supabase.from("buyer_leads").select("tags");
	if (error) return NextResponse.json({ error: error.message }, { status: 500 });
	const set = new Set<string>();
	for (const row of data || []) {
		if (Array.isArray(row.tags)) {
			for (const t of row.tags) if (t && typeof t === "string") set.add(t);
		}
	}
	return NextResponse.json({ tags: Array.from(set).sort() });
}


