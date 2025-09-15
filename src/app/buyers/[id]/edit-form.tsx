"use client";

import { useState } from "react";
import TagInput from "@/components/TagInput";

export default function EditForm({ lead }: { lead: any }) {
	const [form, setForm] = useState(() => ({
		fullName: lead.full_name || "",
		email: lead.email || "",
		phone: lead.phone || "",
		city: lead.city || "",
		propertyType: lead.property_type || "",
		bhk: lead.bhk || "",
		purpose: lead.purpose || "",
		budgetMin: lead.budget_min ?? "",
		budgetMax: lead.budget_max ?? "",
		timeline: lead.timeline || "",
		source: lead.source || "",
		status: lead.status || "New",
		notes: lead.notes || "",
		tags: Array.isArray(lead.tags) ? lead.tags : [],
		updatedAt: lead.updated_at || lead.created_at,
	}));

	function handleChange(
		event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
	) {
		const { name, value } = event.target;
		setForm((prev) => ({ ...prev, [name]: value }));
	}

	async function handleSubmit(event: React.FormEvent) {
		event.preventDefault();
		const errors: string[] = [];
		if (!form.fullName || form.fullName.trim().length < 2) errors.push("Full name must be at least 2 characters");
		const phoneDigits = String(form.phone || "").replace(/\D/g, "");
		if (!/^\d{10,15}$/.test(phoneDigits)) errors.push("Phone must be 10–15 digits");
		if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.push("Email is invalid");
		if ((form.propertyType === "Apartment" || form.propertyType === "Villa") && !form.bhk) errors.push("BHK is required for Apartment/Villa");
		if (form.budgetMin && form.budgetMax && Number(form.budgetMin) > Number(form.budgetMax)) errors.push("Max budget must be >= Min budget");
		if (errors.length) return alert(errors.join("\n"));
		try {
			const res = await fetch(`/api/buyers/${lead.id}`, {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(form),
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data?.error || "Failed to update");
			alert("Saved");
		} catch (err: any) {
			alert(err?.message || String(err));
		}
	}

	return (
		<form onSubmit={handleSubmit} className="rounded-lg border p-6">
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<TextInput id="fullName" name="fullName" label="Full name" value={form.fullName} onChange={handleChange} required />
				<TextInput id="email" name="email" type="email" label="Email" value={form.email} onChange={handleChange} required />
				<TextInput id="phone" name="phone" label="Phone" value={form.phone} onChange={handleChange} required />
				<TextInput id="city" name="city" label="City" value={form.city} onChange={handleChange} />
				<Select id="propertyType" name="propertyType" label="Property Type" value={form.propertyType} onChange={handleChange} required>
					<option value="">Select</option>
					<option value="Apartment">Apartment</option>
					<option value="Villa">Villa</option>
					<option value="Plot">Plot</option>
					<option value="Other">Other</option>
				</Select>
				{(form.propertyType === "Apartment" || form.propertyType === "Villa") && (
					<Select id="bhk" name="bhk" label="BHK" value={form.bhk} onChange={handleChange}>
						<option value="">Select</option>
						<option value="1">1</option>
						<option value="2">2</option>
						<option value="3">3</option>
						<option value="4">4</option>
						<option value="5+">5+</option>
					</Select>
				)}
				<TextInput id="purpose" name="purpose" label="Purpose" value={form.purpose} onChange={handleChange} />
				<TextInput id="budgetMin" name="budgetMin" label="Budget Min" value={form.budgetMin} onChange={handleChange} inputMode="numeric" />
				<TextInput id="budgetMax" name="budgetMax" label="Budget Max" value={form.budgetMax} onChange={handleChange} inputMode="numeric" />
				<Select id="timeline" name="timeline" label="Timeline" value={form.timeline} onChange={handleChange}>
					<option value="">Select</option>
					<option value="0-3 months">0-3 months</option>
					<option value="3-6 months">3-6 months</option>
					<option value="6-12 months">6-12 months</option>
					<option value="12+ months">12+ months</option>
				</Select>
				<TextInput id="source" name="source" label="Source" value={form.source} onChange={handleChange} />
				<Select id="status" name="status" label="Status" value={form.status} onChange={handleChange}>
					<option value="New">New</option>
					<option value="Contacted">Contacted</option>
					<option value="Qualified">Qualified</option>
					<option value="Closed">Closed</option>
				</Select>
				<div className="sm:col-span-2">
					<label className="block text-xs font-medium">Tags</label>
					<div className="mt-1">
						<TagInput value={form.tags} onChange={(tags) => setForm((p) => ({ ...p, tags }))} />
					</div>
				</div>
				<div className="sm:col-span-2">
					<label className="block text-xs font-medium" htmlFor="notes">Notes</label>
					<textarea id="notes" name="notes" value={form.notes} onChange={handleChange} rows={4} className="mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-[15px] outline-none placeholder:text-foreground/50 focus:border-black/30 dark:border-white/15 dark:bg-black dark:focus:border-white/40" />
				</div>
				<input type="hidden" name="updatedAt" value={form.updatedAt} />
			</div>
			<div className="mt-6 flex items-center justify-end gap-3">
				<button type="submit" className="rounded-md bg-foreground px-5 py-2.5 text-sm font-medium text-background">Save</button>
			</div>
		</form>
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
				className="mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-[15px] outline-none placeholder:text-foreground/50 focus:border-black/30 dark:border-white/15 dark:bg-black dark:focus:border-white/40"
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
				className="mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-[15px] outline-none focus:border-black/30 dark:border-white/15 dark:bg-black dark:focus:border-white/40"
			>
				{children}
			</select>
		</div>
	);
}


