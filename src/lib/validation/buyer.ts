import { z } from "zod";

export const buyerCreateSchema = z
	.object({
		fullName: z.string().min(2, "fullName must be at least 2 characters"),
		email: z.string().email().optional().or(z.literal("")).transform((v) => (v === "" ? undefined : v)),
		phone: z
			.string()
			.transform((v) => v.replace(/\D/g, ""))
			.regex(/^\d{10,15}$/, "phone must be 10–15 digits"),
		city: z.string().optional().or(z.literal("")).transform((v) => (v === "" ? undefined : v)),
		propertyType: z.enum(["Apartment", "Villa", "Plot", "Other"]),
		bhk: z.string().optional(),
		purpose: z.string().optional().or(z.literal("")).transform((v) => (v === "" ? undefined : v)),
		budgetMin: z.string().optional().or(z.literal("")).transform((v) => (v === "" ? undefined : v)),
		budgetMax: z.string().optional().or(z.literal("")).transform((v) => (v === "" ? undefined : v)),
		timeline: z.string().optional().or(z.literal("")).transform((v) => (v === "" ? undefined : v)),
		source: z.string().optional().or(z.literal("")).transform((v) => (v === "" ? undefined : v)),
		status: z.string().optional(),
		notes: z.string().optional().or(z.literal("")).transform((v) => (v === "" ? undefined : v)),
		tags: z.array(z.string()).optional(),
	})
	.refine(
		(data) =>
			!(data.propertyType === "Apartment" || data.propertyType === "Villa") || !!data.bhk,
		{
			message: "bhk is required for Apartment/Villa",
			path: ["bhk"],
		}
	)
	.refine((data) => {
		const min = data.budgetMin ? Number(data.budgetMin) : undefined;
		const max = data.budgetMax ? Number(data.budgetMax) : undefined;
		if (min !== undefined && max !== undefined) return min <= max;
		return true;
	}, { message: "budgetMax must be greater than or equal to budgetMin", path: ["budgetMax"] });

export const buyerUpdateSchema = buyerCreateSchema
	.partial()
	.and(
		z.object({ updatedAt: z.string() })
	);


