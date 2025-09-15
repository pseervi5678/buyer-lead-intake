"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export default function Filters({
	initial,
}: {
	initial: { city: string; propertyType: string; status: string; timeline: string; q: string };
}) {
	const router = useRouter();
	const pathname = usePathname();
	const params = useSearchParams();
	const [city, setCity] = useState(initial.city);
	const [propertyType, setPropertyType] = useState(initial.propertyType);
	const [status, setStatus] = useState(initial.status);
	const [timeline, setTimeline] = useState(initial.timeline);
	const [q, setQ] = useState(initial.q);

	const debouncedQ = useDebounce(q, 400);

	useEffect(() => {
		const sp = new URLSearchParams(params.toString());
		sp.set("page", "1");
		if (city) sp.set("city", city); else sp.delete("city");
		if (propertyType) sp.set("propertyType", propertyType); else sp.delete("propertyType");
		if (status) sp.set("status", status); else sp.delete("status");
		if (timeline) sp.set("timeline", timeline); else sp.delete("timeline");
		if (debouncedQ) sp.set("q", debouncedQ); else sp.delete("q");
		router.push(`${pathname}?${sp.toString()}`);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [city, propertyType, status, timeline, debouncedQ]);

	return (
		<div className="flex w-full flex-wrap items-end gap-3">
			<div className="w-40">
				<TextInput id="q" label="Search" placeholder="Name, phone, email" value={q} onChange={(e: any) => setQ(e.target.value)} />
			</div>
			<div className="w-36">
				<TextInput id="city" label="City" value={city} onChange={(e: any) => setCity(e.target.value)} />
			</div>
			<div className="w-44">
				<Select id="propertyType" label="Property Type" value={propertyType} onChange={(e: any) => setPropertyType(e.target.value)}>
					<option value="">All</option>
					<option value="Apartment">Apartment</option>
					<option value="Villa">Villa</option>
					<option value="Plot">Plot</option>
					<option value="Other">Other</option>
				</Select>
			</div>
			<div className="w-36">
				<Select id="status" label="Status" value={status} onChange={(e: any) => setStatus(e.target.value)}>
					<option value="">All</option>
					<option value="New">New</option>
					<option value="Contacted">Contacted</option>
					<option value="Qualified">Qualified</option>
					<option value="Closed">Closed</option>
				</Select>
			</div>
			<div className="w-40">
				<Select id="timeline" label="Timeline" value={timeline} onChange={(e: any) => setTimeline(e.target.value)}>
					<option value="">All</option>
					<option value="0-3 months">0-3 months</option>
					<option value="3-6 months">3-6 months</option>
					<option value="6-12 months">6-12 months</option>
					<option value="12+ months">12+ months</option>
				</Select>
			</div>
		</div>
	);
}

function TextInput({ id, label, ...props }: any) {
	return (
		<div>
			<label className="block text-xs font-medium" htmlFor={id}>
				{label}
			</label>
			<input
				id={id}
				{...props}
				className="mt-1 w-full rounded-md border border-black/10 bg-white px-2 py-1.5 text-[13px] outline-none placeholder:text-foreground/50 focus:border-black/30 dark:border-white/15 dark:bg-black dark:focus:border-white/40"
			/>
		</div>
	);
}

function Select({ id, label, children, ...props }: any) {
	return (
		<div>
			<label className="block text-xs font-medium" htmlFor={id}>
				{label}
			</label>
			<select
				id={id}
				{...props}
				className="mt-1 w-full rounded-md border border-black/10 bg-white px-2 py-1.5 text-[13px] outline-none focus:border-black/30 dark:border-white/15 dark:bg-black dark:focus:border-white/40"
			>
				{children}
			</select>
		</div>
	);
}

function useDebounce<T>(value: T, delay = 300) {
	const [debounced, setDebounced] = useState(value as any);
	useEffect(() => {
		const id = setTimeout(() => setDebounced(value as any), delay);
		return () => clearTimeout(id);
	}, [value, delay]);
	return debounced;
}


