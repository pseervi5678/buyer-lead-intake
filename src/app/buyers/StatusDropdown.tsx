"use client";

import { useState } from "react";

export default function StatusDropdown({ id, initial, onChanged }: { id: string; initial: string; onChanged?: (s: string) => void }) {
	const [status, setStatus] = useState(initial || "New");
	const [busy, setBusy] = useState(false);

	async function update(next: string) {
		setStatus(next);
		setBusy(true);
		try {
			const res = await fetch(`/api/buyers/${id}`, {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ status: next, updatedAt: new Date().toISOString() }),
			});
			if (!res.ok) {
				const data = await res.json().catch(() => ({}));
				throw new Error(data?.error || "Failed to update status");
			}
			onChanged?.(next);
		} catch (e: any) {
			alert(e?.message || String(e));
		} finally {
			setBusy(false);
		}
	}

	return (
		<select value={status} onChange={(e) => update(e.target.value)} disabled={busy} className="rounded border px-2 py-1 text-xs">
			<option value="New">New</option>
			<option value="Contacted">Contacted</option>
			<option value="Qualified">Qualified</option>
			<option value="Closed">Closed</option>
		</select>
	);
}


