import { NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase/server";
import { toCsv } from "@/lib/csv";

const HEADERS = [
	"fullName","email","phone","city","propertyType","bhk","purpose","budgetMin","budgetMax","timeline","source","notes","tags","status"
];

type SearchParams = {
	page?: string;
	city?: string;
	propertyType?: string;
	status?: string;
	timeline?: string;
	q?: string;
	sort?: string;
	order?: string;
};

export async function GET(request: Request) {
	const url = new URL(request.url);
	const sp: SearchParams = Object.fromEntries(url.searchParams.entries());
	const city = (sp.city || "").trim();
	const propertyType = (sp.propertyType || "").trim();
	const status = (sp.status || "").trim();
	const timeline = (sp.timeline || "").trim();
	const q = (sp.q || "").trim();
	const sortKey = (sp.sort || "updatedAt").trim();
	const order = (sp.order || "desc").trim() === "asc" ? "asc" : "desc";

	const supabase = getServerSupabase();
	let qb: any = supabase.from("buyer_leads").select("*");
	if (city) qb = qb.eq("city", city);
	if (propertyType) qb = qb.eq("property_type", propertyType);
	if (status) qb = qb.eq("status", status);
	if (timeline) qb = qb.eq("timeline", timeline);
	if (q) qb = qb.or(`full_name.ilike.%${q}%,phone.ilike.%${q}%,email.ilike.%${q}%`);
	qb = qb.order(sortKey === "createdAt" ? "created_at" : "updated_at", { ascending: order === "asc" });
	const { data, error } = await qb;
	if (error) return NextResponse.json({ error: error.message }, { status: 500 });

	const rows = (data || []).map((r: any) => ({
		fullName: r.full_name,
		email: r.email,
		phone: r.phone,
		city: r.city,
		propertyType: r.property_type,
		bhk: r.bhk,
		purpose: r.purpose,
		budgetMin: r.budget_min,
		budgetMax: r.budget_max,
		timeline: r.timeline,
		source: r.source,
		notes: r.notes,
		tags: Array.isArray(r.tags) ? r.tags.join('|') : '',
		status: r.status,
	}));

	const csv = toCsv(HEADERS, rows);
	return new NextResponse(csv, {
		status: 200,
		headers: {
			"Content-Type": "text/csv; charset=utf-8",
			"Content-Disposition": `attachment; filename=buyers-export.csv`,
		},
	});
}


