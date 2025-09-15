import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSupabase } from "@/lib/supabase/server";
import EditForm from "./edit-form";

export const dynamic = "force-dynamic";

export default async function BuyerDetail({ params }: { params: { id: string } }) {
	const supabase = getServerSupabase();
	const { data, error } = await supabase
		.from("buyer_leads")
		.select("*")
		.eq("id", params.id)
		.single();

	if (error || !data) return notFound();

	const history = await loadHistory(params.id);

	return (
		<div className="min-h-screen bg-background text-foreground font-sans">
			<header className="border-b">
				<div className="mx-auto max-w-3xl px-6 py-6">
					<Link href="/buyers" className="text-blue-600 hover:underline">
						← Back to Buyers
					</Link>
					<h1 className="mt-2 text-2xl font-semibold">{data.full_name}</h1>
					<p className="text-sm text-foreground/70">{data.email} · {data.phone}</p>
				</div>
			</header>
			<main className="mx-auto max-w-3xl px-6 py-8">
				<EditForm lead={data} />
				{history}
			</main>
		</div>
	);
}

async function loadHistory(id: string) {
	const supabase = getServerSupabase();
	try {
		const { data } = await supabase
			.from("buyer_history")
			.select("field, old_value, new_value, created_at")
			.eq("lead_id", id)
			.order("created_at", { ascending: false })
			.limit(5);
		if (!data || data.length === 0) return null as any;
		return (
			<div className="mt-8">
				<h2 className="text-lg font-medium">Recent changes</h2>
				<ul className="mt-3 space-y-2 text-sm">
					{data.map((h: any, i: number) => (
						<li key={i} className="rounded border p-3">
							<div className="text-xs text-foreground/70">{new Date(h.created_at).toLocaleString()}</div>
							<div>
								<strong>{h.field}</strong>: {String(h.old_value ?? "—")} → {String(h.new_value ?? "—")}
							</div>
						</li>
					))}
				</ul>
			</div>
		);
	} catch {
		return null as any;
	}
}


