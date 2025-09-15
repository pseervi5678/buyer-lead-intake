"use client";

import { useState } from "react";

type FormState = {
  fullName: string;
  email: string;
  phone: string;
  budget: string;
  timeframe: string;
  location: string;
  notes: string;
};

const initialFormState: FormState = {
  fullName: "",
  email: "",
  phone: "",
  budget: "",
  timeframe: "",
  location: "",
  notes: "",
};

export default function Home() {
  const [form, setForm] = useState<FormState>(initialFormState);
  const [submitted, setSubmitted] = useState(false);

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    // TODO: Replace with API call or action
    setSubmitted(true);
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <header className="border-b">
        <div className="mx-auto max-w-3xl px-6 py-6">
          <h1 className="text-2xl font-semibold">Buyer Lead Intake</h1>
          <p className="mt-1 text-sm text-foreground/70">
            Tell us about your home search and we’ll follow up shortly.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-10">
        {submitted ? (
          <div className="rounded-lg border bg-white/50 p-6 shadow-sm dark:bg-black/20">
            <h2 className="text-xl font-medium">Thanks! We received your info.</h2>
            <p className="mt-2 text-foreground/70">
              A member of our team will reach out soon.
            </p>
            <button
              className="mt-6 rounded-md bg-foreground px-4 py-2 text-background transition-colors hover:opacity-90"
              onClick={() => setSubmitted(false)}
            >
              Submit another response
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-lg border bg-white/50 p-6 shadow-sm dark:bg-black/20"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium" htmlFor="fullName">
                  Full name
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
                  Email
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
                  Phone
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
                <label className="block text-sm font-medium" htmlFor="budget">
                  Budget
                </label>
                <input
                  id="budget"
                  name="budget"
                  value={form.budget}
                  onChange={handleChange}
                  placeholder="$500k - $700k"
                  className="mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-[15px] outline-none transition-colors placeholder:text-foreground/50 focus:border-black/30 dark:border-white/15 dark:bg-black dark:focus:border-white/40"
                />
              </div>

              <div>
                <label className="block text-sm font-medium" htmlFor="timeframe">
                  Timeframe
                </label>
                <select
                  id="timeframe"
                  name="timeframe"
                  value={form.timeframe}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-[15px] outline-none transition-colors focus:border-black/30 dark:border-white/15 dark:bg-black dark:focus:border-white/40"
                >
                  <option value="">Select timeframe</option>
                  <option value="0-3 months">0-3 months</option>
                  <option value="3-6 months">3-6 months</option>
                  <option value="6-12 months">6-12 months</option>
                  <option value="> 12 months">12+ months</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium" htmlFor="location">
                  Preferred areas
                </label>
                <input
                  id="location"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="Neighborhoods or cities"
                  className="mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-[15px] outline-none transition-colors placeholder:text-foreground/50 focus:border-black/30 dark:border-white/15 dark:bg-black dark:focus:border-white/40"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium" htmlFor="notes">
                  Notes
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Tell us what matters most—schools, commute, size, etc."
                  className="mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-[15px] outline-none transition-colors placeholder:text-foreground/50 focus:border-black/30 dark:border-white/15 dark:bg-black dark:focus:border-white/40"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <p className="text-xs text-foreground/60">
                By submitting, you agree to be contacted about your inquiry.
              </p>
              <button
                type="submit"
                className="rounded-md bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-colors hover:opacity-90"
              >
                Submit
              </button>
            </div>
          </form>
        )}
      </main>

      <footer className="border-t">
        <div className="mx-auto max-w-3xl px-6 py-6 text-sm text-foreground/70">
          © {new Date().getFullYear()} Buyer Lead Intake
        </div>
      </footer>
    </div>
  );
}
