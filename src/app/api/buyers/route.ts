import { NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase/server";
import { buyerCreateSchema } from "@/lib/validation/buyer";
import { cookies } from "next/headers";

type BuyerLeadPayload = {
	fullName: string;
	email: string;
	phone: string;
	city?: string;
	propertyType: string;
	bhk?: string;
	purpose?: string;
	budgetMin?: string;
	budgetMax?: string;
	timeline?: string;
	source?: string;
	status?: string;
	notes?: string;
	tags?: string[];
};

export async function POST(request: Request) {
	let body: BuyerLeadPayload;
	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
	}

	// Validation with Zod
	const parsed = buyerCreateSchema.safeParse(body);
	if (!parsed.success) {
		return NextResponse.json({ error: parsed.error.issues.map((i) => i.message).join("; ") }, { status: 400 });
	}
	const payload = parsed.data;

	try {
		const supabase = getServerSupabase();
		const cookieStore = cookies();
		const ownerId = request.headers.get("x-user-id") || cookieStore.get("uid")?.value || null;
		const { error, data } = await supabase
			.from("buyer_leads")
			.insert([
				{
					full_name: payload.fullName,
					email: payload.email ?? null,
					phone: payload.phone,
					city: payload.city ?? null,
					property_type: payload.propertyType,
					bhk: payload.bhk ?? null,
					purpose: payload.purpose ?? null,
					budget_min: payload.budgetMin ?? null,
					budget_max: payload.budgetMax ?? null,
					timeline: payload.timeline ?? null,
					source: payload.source ?? null,
					status: payload.status ?? "New",
					notes: payload.notes ?? null,
					tags: payload.tags ?? null,
					owner_id: ownerId,
				},
			])
			.select()
			.single();

		if (error) {
			return NextResponse.json({ error: error.message }, { status: 500 });
		}

		// Write a history entry
		try {
			await supabase.from("buyer_history").insert([
				{
					lead_id: data.id,
					field: "created",
					old_value: null,
					new_value: "created",
				},
			]);
		} catch (_) {
			// ignore if history table missing
		}

		return NextResponse.json({ ok: true, lead: data }, { status: 201 });
	} catch (err: any) {
		return NextResponse.json({ error: String(err?.message ?? err) }, { status: 500 });
	}
}


