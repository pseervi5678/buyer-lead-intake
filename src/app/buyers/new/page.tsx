"use client";

import { useMemo, useState } from "react";

type BuyerLeadForm = {
	fullName: string;
	email: string;
	phone: string;
	city: string;
	propertyType: "Apartment" | "Villa" | "Plot" | "Other" | "";
	bhk: "1" | "2" | "3" | "4" | "5+" | "";
	purpose: "Buy" | "Invest" | "";
	budgetMin: string;
	budgetMax: string;
	timeline: "0-3 months" | "3-6 months" | "6-12 months" | "12+ months" | "";
	source: "Referral" | "Portal" | "Website" | "Walk-in" | "Other" | "";
	notes: string;
	tags: string[];
};

const initialState: BuyerLeadForm = {
	fullName: "",
	email: "",
	phone: "",
	city: "",
	propertyType: "",
	bhk: "",
	purpose: "",
	budgetMin: "",
	budgetMax: "",
	timeline: "",
	source: "",
	notes: "",
	tags: [],
};

export default function Page() {
	const [form, setForm] = useState<BuyerLeadForm>(initialState);
	const [tagsInput, setTagsInput] = useState("");
	const showBhk = useMemo(
		() => form.propertyType === "Apartment" || form.propertyType === "Villa",
		[form.propertyType]
	);

	function handleChange(
		event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
	) {
		const { name, value } = event.target;
		setForm((prev) => ({ ...prev, [name]: value }));
	}

	function handleTagsKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
		if (event.key === "," || event.key === "Enter") {
			event.preventDefault();
			const next = tagsInput.trim().replace(/,$/, "");
			if (next) {
				setForm((prev) => ({ ...prev, tags: Array.from(new Set([...prev.tags, next])) }));
				setTagsInput("");
			}
		}
		if (event.key === "Backspace" && tagsInput === "" && form.tags.length > 0) {
			setForm((prev) => ({ ...prev, tags: prev.tags.slice(0, -1) }));
		}
	}

	function removeTag(tag: string) {
		setForm((prev) => ({ ...prev, tags: prev.tags.filter((t) => t !== tag) }));
	}

	async function handleSubmit(event: React.FormEvent) {
		event.preventDefault();
		const errors: string[] = [];
		if (!form.fullName || form.fullName.trim().length < 2) errors.push("Full name must be at least 2 characters");
		const phoneDigits = form.phone.replace(/\D/g, "");
		if (!/^\d{10,15}$/.test(phoneDigits)) errors.push("Phone must be 10–15 digits");
		if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.push("Email is invalid");
		if ((form.propertyType === "Apartment" || form.propertyType === "Villa") && !form.bhk) errors.push("BHK is required for Apartment/Villa");
		if (form.budgetMin && form.budgetMax && Number(form.budgetMin) > Number(form.budgetMax)) errors.push("Max budget must be >= Min budget");
		if (errors.length) return alert(errors.join("\n"));

		const payload = {
			fullName: form.fullName,
			email: form.email,
			phone: form.phone,
			city: form.city || undefined,
			propertyType: form.propertyType,
			bhk: (form.propertyType === "Apartment" || form.propertyType === "Villa")
				? form.bhk || undefined
				: undefined,
			purpose: form.purpose || undefined,
			budgetMin: form.budgetMin || undefined,
			budgetMax: form.budgetMax || undefined,
			timeline: form.timeline || undefined,
			source: form.source || undefined,
			status: "New",
			notes: form.notes || undefined,
			tags: form.tags.length ? form.tags : undefined,
		};

		try {
			const res = await fetch("/api/buyers", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data?.error || "Failed to create lead");
			alert("Lead created successfully");
			setForm(initialState);
			setTagsInput("");
		} catch (err: any) {
			alert(err?.message || String(err));
		}
	}

	return (
		<div className="min-h-screen bg-background text-foreground font-sans">
			<header className="border-b">
				<div className="mx-auto max-w-3xl px-6 py-6">
					<h1 className="text-2xl font-semibold">Create Buyer Lead</h1>
					<p className="mt-1 text-sm text-foreground/70">/buyers/new</p>
				</div>
			</header>

			<main className="mx-auto max-w-3xl px-6 py-8">
				<form
					onSubmit={handleSubmit}
					className="rounded-lg border bg-white/50 p-6 shadow-sm dark:bg-black/20"
				>
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<div className="sm:col-span-2">
							<label className="block text-sm font-medium" htmlFor="fullName">
								fullName
							</label>
							<input
								id="fullName"
								name="fullName"
								value={form.fullName}
								onChange={handleChange}
								required
								placeholder="Jane Doe"
								className="mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-[15px] outline-none transition-colors placeholder:text-foreground/50 focus:border-black/30 dark:border-white/15 dark:bg-black dark:focus:border-white/40"
							/>
						</div>

						<div>
							<label className="block text-sm font-medium" htmlFor="email">
								email
							</label>
							<input
								id="email"
								type="email"
								name="email"
								value={form.email}
								onChange={handleChange}
								required
								placeholder="jane@example.com"
								className="mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-[15px] outline-none transition-colors placeholder:text-foreground/50 focus:border-black/30 dark:border-white/15 dark:bg-black dark:focus:border-white/40"
							/>
						</div>

						<div>
							<label className="block text-sm font-medium" htmlFor="phone">
								phone
							</label>
							<input
								id="phone"
								name="phone"
								value={form.phone}
								onChange={handleChange}
								required
								placeholder="(555) 123-4567"
								className="mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-[15px] outline-none transition-colors placeholder:text-foreground/50 focus:border-black/30 dark:border-white/15 dark:bg-black dark:focus:border-white/40"
							/>
						</div>

						<div>
							<label className="block text-sm font-medium" htmlFor="city">
								city
							</label>
							<input
								id="city"
								name="city"
								value={form.city}
								onChange={handleChange}
								placeholder="Bengaluru"
								className="mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-[15px] outline-none transition-colors placeholder:text-foreground/50 focus:border-black/30 dark:border-white/15 dark:bg-black dark:focus:border-white/40"
							/>
						</div>

						<div>
							<label className="block text-sm font-medium" htmlFor="propertyType">
								propertyType
							</label>
							<select
								id="propertyType"
								name="propertyType"
								value={form.propertyType}
								onChange={handleChange}
								required
								className="mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-[15px] outline-none transition-colors focus:border-black/30 dark:border-white/15 dark:bg-black dark:focus:border-white/40"
							>
								<option value="">Select property type</option>
								<option value="Apartment">Apartment</option>
								<option value="Villa">Villa</option>
								<option value="Plot">Plot</option>
								<option value="Other">Other</option>
							</select>
						</div>

						{showBhk && (
							<div>
								<label className="block text-sm font-medium" htmlFor="bhk">
									bhk
								</label>
								<select
									id="bhk"
									name="bhk"
									value={form.bhk}
									onChange={handleChange}
									required={showBhk}
									className="mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-[15px] outline-none transition-colors focus:border-black/30 dark:border-white/15 dark:bg-black dark:focus:border-white/40"
								>
									<option value="">Select BHK</option>
									<option value="1">1</option>
									<option value="2">2</option>
									<option value="3">3</option>
									<option value="4">4</option>
									<option value="5+">5+</option>
								</select>
							</div>
						)}

						<div>
							<label className="block text-sm font-medium" htmlFor="purpose">
								purpose
							</label>
							<select
								id="purpose"
								name="purpose"
								value={form.purpose}
								onChange={handleChange}
								required
								className="mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-[15px] outline-none transition-colors focus:border-black/30 dark:border-white/15 dark:bg-black dark:focus:border-white/40"
							>
								<option value="">Select purpose</option>
								<option value="Buy">Buy</option>
								<option value="Invest">Invest</option>
							</select>
						</div>

						<div>
							<label className="block text-sm font-medium" htmlFor="budgetMin">
								budgetMin
							</label>
							<input
								id="budgetMin"
								name="budgetMin"
								value={form.budgetMin}
								onChange={handleChange}
								inputMode="numeric"
								placeholder="e.g. 500000"
								className="mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-[15px] outline-none transition-colors placeholder:text-foreground/50 focus:border-black/30 dark:border-white/15 dark:bg-black dark:focus:border-white/40"
							/>
						</div>

						<div>
							<label className="block text-sm font-medium" htmlFor="budgetMax">
								budgetMax
							</label>
							<input
								id="budgetMax"
								name="budgetMax"
								value={form.budgetMax}
								onChange={handleChange}
								inputMode="numeric"
								placeholder="e.g. 700000"
								className="mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-[15px] outline-none transition-colors placeholder:text-foreground/50 focus:border-black/30 dark:border-white/15 dark:bg-black dark:focus:border-white/40"
							/>
						</div>

						<div>
							<label className="block text-sm font-medium" htmlFor="timeline">
								timeline
							</label>
							<select
								id="timeline"
								name="timeline"
								value={form.timeline}
								onChange={handleChange}
								className="mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-[15px] outline-none transition-colors focus:border-black/30 dark:border-white/15 dark:bg-black dark:focus:border-white/40"
							>
								<option value="">Select timeline</option>
								<option value="0-3 months">0-3 months</option>
								<option value="3-6 months">3-6 months</option>
								<option value="6-12 months">6-12 months</option>
								<option value="12+ months">12+ months</option>
							</select>
						</div>

						<div>
							<label className="block text-sm font-medium" htmlFor="source">
								source
							</label>
							<select
								id="source"
								name="source"
								value={form.source}
								onChange={handleChange}
								className="mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-[15px] outline-none transition-colors focus:border-black/30 dark:border-white/15 dark:bg-black dark:focus:border-white/40"
							>
								<option value="">Select source</option>
								<option value="Referral">Referral</option>
								<option value="Portal">Portal</option>
								<option value="Website">Website</option>
								<option value="Walk-in">Walk-in</option>
								<option value="Other">Other</option>
							</select>
						</div>

						<div className="sm:col-span-2">
							<label className="block text-sm font-medium" htmlFor="notes">
								notes
							</label>
							<textarea
								id="notes"
								name="notes"
								value={form.notes}
								onChange={handleChange}
								rows={4}
								placeholder="Additional context"
								className="mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-[15px] outline-none transition-colors placeholder:text-foreground/50 focus:border-black/30 dark:border-white/15 dark:bg-black dark:focus:border-white/40"
							/>
						</div>

						<div className="sm:col-span-2">
							<label className="block text-sm font-medium" htmlFor="tags">
								tags[]
							</label>
							<div className="mt-1 flex flex-wrap items-center gap-2 rounded-md border border-black/10 bg-white px-2 py-2 dark:border-white/15 dark:bg-black">
								{form.tags.map((tag) => (
									<span
										key={tag}
										className="inline-flex items-center gap-1 rounded bg-foreground/10 px-2 py-1 text-xs"
									>
										{tag}
										<button
											type="button"
											aria-label={`Remove ${tag}`}
											onClick={() => removeTag(tag)}
											className="rounded p-0.5 text-foreground/70 hover:bg-foreground/20"
										>
											×
										</button>
									</span>
								))}
								<input
									id="tags"
									name="tags"
									value={tagsInput}
									onChange={(e) => setTagsInput(e.target.value)}
									onKeyDown={handleTagsKeyDown}
									placeholder="Type a tag and press Enter or ,"
									className="min-w-[160px] flex-1 bg-transparent px-2 py-1 text-[15px] outline-none placeholder:text-foreground/50"
								/>
							</div>
						</div>
					</div>

					<div className="mt-6 flex items-center justify-between">
						<p className="text-xs text-foreground/60">
							Fields: fullName, email, phone, city, propertyType, bhk, purpose, budgetMin,
							budgetMax, timeline, source, notes, tags[]
						</p>
						<button
							type="submit"
							className="rounded-md bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-colors hover:opacity-90"
						>
							Create Lead
						</button>
					</div>
				</form>
			</main>
		</div>
	);
}


