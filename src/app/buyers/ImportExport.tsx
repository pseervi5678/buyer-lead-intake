"use client";

import { useState } from "react";

export default function ImportExport({ queryString }: { queryString: string }) {
	const [errors, setErrors] = useState<Array<{ row: number; message: string }>>([]);
	const [busy, setBusy] = useState(false);

	async function onImport(ev: React.ChangeEvent<HTMLInputElement>) {
		const file = ev.target.files?.[0];
		if (!file) return;
		const text = await file.text();
		setBusy(true);
		setErrors([]);
		try {
			const res = await fetch("/api/buyers/import", { method: "POST", headers: { "Content-Type": "text/csv" }, body: text });
			const data = await res.json();
			if (!res.ok) throw new Error(data?.error || "Import failed");
			setErrors(data.errors || []);
			alert(`Inserted ${data.inserted}. Errors: ${data.errors?.length || 0}`);
		} catch (e: any) {
			alert(e?.message || String(e));
		} finally {
			setBusy(false);
		}
	}

	function onExport() {
		const url = `/api/buyers/export${queryString ? `?${queryString}` : ""}`;
		window.location.href = url;
	}

	return (
		<div className="flex items-center gap-3">
			<label className="inline-flex cursor-pointer items-center gap-2 rounded border px-3 py-2 text-sm">
				<input type="file" accept=".csv" onChange={onImport} disabled={busy} />
				Import CSV
			</label>
			<button className="rounded border px-3 py-2 text-sm" onClick={onExport} disabled={busy}>Export CSV</button>
			{errors.length > 0 && (
				<div className="ml-4 max-h-40 w-[480px] overflow-auto rounded border p-2 text-xs">
					<table className="w-full">
						<thead>
							<tr><th className="text-left">Row</th><th className="text-left">Error</th></tr>
						</thead>
						<tbody>
							{errors.map((e, i) => (
								<tr key={i}><td className="pr-2 align-top">{e.row}</td><td>{e.message}</td></tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</div>
	);
}


