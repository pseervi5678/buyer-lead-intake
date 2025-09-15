import { NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase/server";
import { buyerUpdateSchema } from "@/lib/validation/buyer";

type BuyerLeadUpdate = {
	fullName?: string;
	email?: string;
	phone?: string;
	city?: string | null;
	propertyType?: string;
	bhk?: string | null;
	purpose?: string | null;
	budgetMin?: string | number | null;
	budgetMax?: string | number | null;
	timeline?: string | null;
	source?: string | null;
	status?: string | null;
	notes?: string | null;
	tags?: string[] | null;
	updatedAt: string; // ISO string sent from client for concurrency check
};

export async function PUT(request: Request, { params }: { params: { id: string } }) {
	let body: BuyerLeadUpdate;
	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
	}

	const parsed = buyerUpdateSchema.safeParse(body as any);
	if (!parsed.success) {
		return NextResponse.json({ error: parsed.error.issues.map((i) => i.message).join("; ") }, { status: 400 });
	}
	body = parsed.data as any;

	if (!body.updatedAt) {
		return NextResponse.json({ error: "Missing updatedAt for concurrency" }, { status: 400 });
	}

	const supabase = getServerSupabase();

	// Load current row for concurrency + diff
	const { data: current, error: loadErr } = await supabase
		.from("buyer_leads")
		.select("*")
		.eq("id", params.id)
		.single();

	if (loadErr || !current) {
		return NextResponse.json({ error: loadErr?.message || "Not found" }, { status: 404 });
	}

	const sentUpdatedAt = new Date(body.updatedAt).toISOString();
	const rowUpdatedAt = new Date(current.updated_at || current.created_at).toISOString();
	if (sentUpdatedAt !== rowUpdatedAt) {
		return NextResponse.json(
			{ error: "Record changed, please refresh" },
			{ status: 409 }
		);
	}

	// Build update payload
	const update: Record<string, any> = {};
	if (body.fullName !== undefined) update.full_name = body.fullName;
	if (body.email !== undefined) update.email = body.email;
	if (body.phone !== undefined) update.phone = body.phone;
	if (body.city !== undefined) update.city = body.city;
	if (body.propertyType !== undefined) update.property_type = body.propertyType;
	if (body.bhk !== undefined) update.bhk = body.bhk;
	if (body.purpose !== undefined) update.purpose = body.purpose;
	if (body.budgetMin !== undefined) update.budget_min = body.budgetMin === "" ? null : body.budgetMin;
	if (body.budgetMax !== undefined) update.budget_max = body.budgetMax === "" ? null : body.budgetMax;
	if (body.timeline !== undefined) update.timeline = body.timeline;
	if (body.source !== undefined) update.source = body.source;
	if (body.status !== undefined) update.status = body.status;
	if (body.notes !== undefined) update.notes = body.notes;
	if (body.tags !== undefined) update.tags = body.tags;

	// Compute diffs for history
	const diffs: Array<{ field: string; old: any; new: any }> = [];
	for (const [key, newVal] of Object.entries(update)) {
		const oldVal = current[key];
		const changed = JSON.stringify(oldVal) !== JSON.stringify(newVal);
		if (changed) diffs.push({ field: key, old: oldVal, new: newVal });
	}

	const { data: updated, error: updErr } = await supabase
		.from("buyer_leads")
		.update(update)
		.eq("id", params.id)
		.select()
		.single();

	if (updErr) {
		return NextResponse.json({ error: updErr.message }, { status: 500 });
	}

	// Try to write history entries; ignore if table doesn't exist
	if (diffs.length > 0) {
		try {
			await supabase.from("buyer_history").insert(
				diffs.map((d) => ({
					lead_id: params.id,
					field: d.field,
					old_value: d.old,
					new_value: d.new,
				}) as any)
			);
		} catch (_) {
			// ignore
		}
	}

	return NextResponse.json({ ok: true, lead: updated }, { status: 200 });
}


