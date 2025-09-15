import Link from "next/link";
import { getServerSupabase } from "@/lib/supabase/server";
import Filters from "./Filters";
import ImportExport from "./ImportExport";
import StatusDropdown from "./StatusDropdown";

type SearchParams = {
	page?: string;
	city?: string;
	propertyType?: string;
	status?: string;
	timeline?: string;
	q?: string;
	sort?: string; // updatedAt|createdAt
	order?: string; // asc|desc
};

const PAGE_SIZE = 10;

export const dynamic = "force-dynamic";

export default async function BuyersPage({
	searchParams,
}: {
	searchParams: Promise<SearchParams>;
}) {
	const sp = await searchParams;
	const page = Math.max(parseInt(sp.page || "1", 10) || 1, 1);
	const from = (page - 1) * PAGE_SIZE;
	const to = from + PAGE_SIZE - 1;

	const city = (sp.city || "").trim();
	const propertyType = (sp.propertyType || "").trim();
	const status = (sp.status || "").trim();
	const timeline = (sp.timeline || "").trim();
	const q = (sp.q || "").trim();
	const sortKey = (sp.sort || "updatedAt").trim();
	const order = (sp.order || "desc").trim() === "asc" ? "asc" : "desc";

	const supabase = getServerSupabase();

	function applyFilters(query: ReturnType<typeof supabase.from>) {
		let qb = (query as any).select("*", { count: "exact" });
		if (city) qb = qb.eq("city", city);
		if (propertyType) qb = qb.eq("property_type", propertyType);
		if (status) qb = qb.eq("status", status);
		if (timeline) qb = qb.eq("timeline", timeline);
		if (q) {
			// OR search over full_name, phone, email
			qb = qb.or(
				`full_name.ilike.%${q}%,phone.ilike.%${q}%,email.ilike.%${q}%`
			);
		}
		return qb;
	}

	let data: any[] | null = null;
	let count: number | null = null;
	let error: any = null;

	const sortColumn = sortKey === "createdAt" ? "created_at" : "updated_at";

	// Attempt order by updated_at; fallback to created_at if column is missing
	{
		let qb = applyFilters(supabase.from("buyer_leads"));
		qb = qb.order(sortColumn, { ascending: order === "asc" }).range(from, to);
		const res = await qb;
		data = res.data as any[] | null;
		count = res.count;
		error = res.error;
		if (error && /column .* does not exist/i.test(String(error.message))) {
			const retry = await applyFilters(supabase.from("buyer_leads"))
				.order("created_at", { ascending: order === "asc" })
				.range(from, to);
			data = retry.data as any[] | null;
			count = retry.count;
			error = retry.error;
		}
	}

	const total = count || 0;
	const totalPages = Math.max(Math.ceil(total / PAGE_SIZE), 1);

	const qs = new URLSearchParams();
	if (city) qs.set("city", city);
	if (propertyType) qs.set("propertyType", propertyType);
	if (status) qs.set("status", status);
	if (timeline) qs.set("timeline", timeline);
	if (q) qs.set("q", q);
	qs.set("sort", sortKey);
	qs.set("order", order);

	return (
		<div className="min-h-screen bg-background text-foreground font-sans">
			<header className="border-b">
				<div className="mx-auto max-w-6xl px-6 py-6">
					<h1 className="text-2xl font-semibold">Buyers</h1>
					<p className="mt-1 text-sm text-foreground/70">List & Search</p>
				</div>
			</header>

			<main className="mx-auto max-w-6xl px-6 py-6">
				<div className="mb-4 flex flex-wrap items-center justify-between gap-3">
					<Filters initial={{ city, propertyType, status, timeline, q }} />
					<div className="flex items-center gap-3">
						<ImportExport queryString={qs.toString()} />
						<Link
							className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background"
							href="/buyers/new"
						>
							+ New Lead
						</Link>
					</div>
				</div>

				<div className="overflow-x-auto rounded-lg border">
					<table className="min-w-full text-sm">
						<thead className="bg-foreground/5 text-left text-xs uppercase text-foreground/70">
							<tr>
								<th className="px-4 py-2">Name</th>
								<th className="px-4 py-2">Phone</th>
								<th className="px-4 py-2">City</th>
								<th className="px-4 py-2">PropertyType</th>
								<th className="px-4 py-2">Budget</th>
								<th className="px-4 py-2">Timeline</th>
								<th className="px-4 py-2">Status</th>
								<th className="px-4 py-2">UpdatedAt</th>
								<th className="px-4 py-2" />
							</tr>
						</thead>
						<tbody>
							{error && (
								<tr>
									<td className="px-4 py-3 text-red-600" colSpan={9}>
										{String(error.message)}
									</td>
								</tr>
							)}
							{!error && (!data || data.length === 0) && (
								<tr>
									<td className="px-4 py-6 text-center text-foreground/60" colSpan={9}>
										No leads found
									</td>
								</tr>
							)}
							{(data || []).map((row) => {
								const budget = [row.budget_min, row.budget_max]
									.filter((v) => v !== null && v !== undefined && String(v) !== "")
									.join(" – ");
								return (
									<tr key={row.id} className="border-t">
										<td className="px-4 py-3">{row.full_name}</td>
										<td className="px-4 py-3">{row.phone}</td>
										<td className="px-4 py-3">{row.city || "—"}</td>
										<td className="px-4 py-3">{row.property_type}</td>
										<td className="px-4 py-3">{budget || "—"}</td>
										<td className="px-4 py-3">{row.timeline || "—"}</td>
										<td className="px-4 py-3"><StatusDropdown id={row.id} initial={row.status || "New"} /></td>
										<td className="px-4 py-3">{row.updated_at || row.created_at}</td>
										<td className="px-4 py-3 text-right">
											<Link className="text-blue-600 hover:underline" href={`/buyers/${row.id}`}>
												View / Edit
											</Link>
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>

				<Pagination currentPage={page} totalPages={totalPages} />
			</main>
		</div>
	);
}

function Pagination({ currentPage, totalPages }: { currentPage: number; totalPages: number }) {
	const prev = Math.max(currentPage - 1, 1);
	const next = Math.min(currentPage + 1, totalPages);
	return (
		<div className="mt-4 flex items-center justify-between text-sm">
			<Link
				className="rounded border px-3 py-1.5 disabled:pointer-events-none disabled:opacity-50"
				href={`?page=${prev}`}
				aria-disabled={currentPage <= 1}
			>
				Previous
			</Link>
			<div className="text-foreground/70">
				Page {currentPage} of {totalPages}
			</div>
			<Link
				className="rounded border px-3 py-1.5 disabled:pointer-events-none disabled:opacity-50"
				href={`?page=${next}`}
				aria-disabled={currentPage >= totalPages}
			>
				Next
			</Link>
		</div>
	);
}


