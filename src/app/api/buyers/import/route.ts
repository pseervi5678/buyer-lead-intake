import { NextResponse } from "next/server";
import { buyerCreateSchema } from "@/lib/validation/buyer";
import { parseCsv } from "@/lib/csv";
import { getServerSupabase } from "@/lib/supabase/server";

const EXPECTED_HEADERS = [
	"fullName","email","phone","city","propertyType","bhk","purpose","budgetMin","budgetMax","timeline","source","notes","tags","status"
];

export async function POST(request: Request) {
	const text = await request.text();
	const { headers, rows } = parseCsv(text);
	if (headers.length === 0) {
		return NextResponse.json({ error: "Empty CSV" }, { status: 400 });
	}
	const missing = EXPECTED_HEADERS.filter(h => !headers.includes(h));
	if (missing.length) {
		return NextResponse.json({ error: `Missing headers: ${missing.join(', ')}` }, { status: 400 });
	}
	if (rows.length > 200) {
		return NextResponse.json({ error: "CSV exceeds 200 rows limit" }, { status: 400 });
	}

	const errors: Array<{ row: number; message: string }> = [];
	const valid: any[] = [];

	for (let i = 0; i < rows.length; i++) {
		const r = rows[i];
		const obj: Record<string, any> = {};
		for (let c = 0; c < headers.length && c < r.length; c++) {
			obj[headers[c]] = r[c];
		}
		if (typeof obj.tags === "string" && obj.tags.length) {
			obj.tags = String(obj.tags).split("|").map((s) => s.trim()).filter(Boolean);
		}
		const parsed = buyerCreateSchema.safeParse(obj);
		if (!parsed.success) {
			errors.push({ row: i + 2, message: parsed.error.issues.map(x => x.message).join("; ") });
			continue;
		}
		valid.push(parsed.data);
	}

	if (valid.length === 0) {
		return NextResponse.json({ inserted: 0, errors }, { status: 400 });
	}

	const supabase = getServerSupabase();
	// naive transaction: best effort using RPC or sequential inserts; Supabase JS lacks multi-stmt tx here
	// We'll insert valid rows; if any fails, we stop and report. For real tx, use a Postgres function.
	let inserted = 0;
	for (const v of valid) {
		const { error } = await supabase.from("buyer_leads").insert([
			{
				full_name: v.fullName,
				email: v.email ?? null,
				phone: v.phone,
				city: v.city ?? null,
				property_type: v.propertyType,
				bhk: v.bhk ?? null,
				purpose: v.purpose ?? null,
				budget_min: v.budgetMin ?? null,
				budget_max: v.budgetMax ?? null,
				timeline: v.timeline ?? null,
				source: v.source ?? null,
				status: v.status ?? "New",
				notes: v.notes ?? null,
				tags: v.tags ?? null,
			},
		]);
		if (error) {
			errors.push({ row: 0, message: error.message });
			break;
		}
		inserted++;
	}

	return NextResponse.json({ inserted, errors });
}


