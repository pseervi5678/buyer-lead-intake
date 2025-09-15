"use client";

import { useEffect, useMemo, useState } from "react";

export default function TagInput({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
	const [all, setAll] = useState<string[]>([]);
	const [q, setQ] = useState("");

	useEffect(() => {
		fetch("/api/tags").then(r => r.json()).then(d => setAll(d.tags || [])).catch(() => {});
	}, []);

	const suggestions = useMemo(() => {
		const needle = q.trim().toLowerCase();
		if (!needle) return all.filter(t => !value.includes(t)).slice(0, 8);
		return all.filter(t => t.toLowerCase().includes(needle) && !value.includes(t)).slice(0, 8);
	}, [q, all, value]);

	function add(tag: string) {
		if (!tag) return;
		if (value.includes(tag)) return;
		onChange([...value, tag]);
		setQ("");
	}

	function remove(tag: string) {
		onChange(value.filter(t => t !== tag));
	}

	function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
		if (e.key === "Enter" || e.key === ",") {
			e.preventDefault();
			add(q.trim());
		}
		if (e.key === "Backspace" && q === "" && value.length > 0) {
			onChange(value.slice(0, -1));
		}
	}

	return (
		<div className="rounded-md border border-black/10 p-2 dark:border-white/15">
			<div className="flex flex-wrap items-center gap-2">
				{value.map(t => (
					<span key={t} className="inline-flex items-center gap-1 rounded bg-foreground/10 px-2 py-1 text-xs">
						{t}
						<button type="button" className="rounded p-0.5 hover:bg-foreground/20" onClick={() => remove(t)}>×</button>
					</span>
				))}
				<input
					value={q}
					onChange={(e) => setQ(e.target.value)}
					onKeyDown={onKeyDown}
					placeholder="Add tag"
					className="min-w-[140px] flex-1 bg-transparent px-2 py-1 text-[14px] outline-none placeholder:text-foreground/50"
				/>
			</div>
			{suggestions.length > 0 && (
				<div className="mt-2 grid grid-cols-2 gap-2">
					{suggestions.map(s => (
						<button key={s} type="button" className="rounded border px-2 py-1 text-xs hover:bg-foreground/5" onClick={() => add(s)}>
							{s}
						</button>
					))}
				</div>
			)}
		</div>
	);
}


