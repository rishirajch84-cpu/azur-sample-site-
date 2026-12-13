"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import { vehicles } from "@/data/vehicles";

const TYPES = [
  ["GENERAL", "General enquiry"],
  ["SPECIFICATIONS", "Specifications"],
  ["PRICING", "Pricing"],
  ["CONFIGURATION", "Configuration"],
  ["DELIVERY", "Delivery"],
  ["OTHER", "Other"],
] as const;

type Status = "idle" | "sending" | "ok" | "error";

const field =
  "w-full border-0 border-b border-white/25 bg-transparent px-0 py-3 text-base text-[#f3efe6] placeholder:text-[#c9ccd1]/50 focus:border-[#f3efe6] focus:outline-none focus-visible:ring-0";
const label = "mb-1 block text-[0.7rem] uppercase tracking-[0.25em] text-[#c9ccd1]";

export default function EnquiryForm({ vehicle, onVehicleChange }: { vehicle: string; onVehicleChange: (slug: string) => void }) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const get = (k: string) => String(fd.get(k) ?? "");
    setStatus("sending");
    setErrors({});
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: get("name"),
          email: get("email"),
          phone: get("phone"),
          vehicleSlug: vehicle,
          enquiryType: get("enquiryType"),
          message: get("message"),
          website: get("website"), // honeypot, must stay empty for real users
        }),
      });
      const json = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        error?: { details?: { field?: string; message?: string }[] };
      } | null;
      if (res.ok && json?.success) {
        setStatus("ok");
        setMessage(json.message ?? "Your enquiry has been received.");
        form.reset();
        return;
      }
      const fe: Record<string, string> = {};
      for (const d of json?.error?.details ?? []) if (d.field) fe[d.field] = d.message ?? "Invalid value";
      setErrors(fe);
      setStatus("error");
      setMessage(json?.message ?? "Something went wrong. Please try again.");
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  }

  const err = (k: string) =>
    errors[k] ? (
      <p id={`err-${k}`} className="mt-1 text-sm text-[#e6b8b0]">
        {errors[k]}
      </p>
    ) : null;

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6" aria-describedby="enquiry-status">
      {/* honeypot */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label htmlFor="e-vehicle" className={label}>Vehicle</label>
          <select id="e-vehicle" value={vehicle} onChange={(e) => onVehicleChange(e.target.value)} className={field}>
            {vehicles.map((v) => (
              <option key={v.slug} value={v.slug} className="bg-[#0b0b0c]">{v.name}</option>
            ))}
          </select>
          {err("vehicleSlug")}
        </div>
        <div>
          <label htmlFor="e-type" className={label}>Enquiry type</label>
          <select id="e-type" name="enquiryType" defaultValue="GENERAL" className={field}>
            {TYPES.map(([v, l]) => (
              <option key={v} value={v} className="bg-[#0b0b0c]">{l}</option>
            ))}
          </select>
          {err("enquiryType")}
        </div>
      </div>

      <div>
        <label htmlFor="e-name" className={label}>Full name</label>
        <input id="e-name" name="name" autoComplete="name" required aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "err-name" : undefined} className={field} />
        {err("name")}
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label htmlFor="e-email" className={label}>Email</label>
          <input id="e-email" name="email" type="email" autoComplete="email" required aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "err-email" : undefined} className={field} />
          {err("email")}
        </div>
        <div>
          <label htmlFor="e-phone" className={label}>Phone</label>
          <input id="e-phone" name="phone" type="tel" autoComplete="tel" required aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "err-phone" : undefined} className={field} />
          {err("phone")}
        </div>
      </div>
      <div>
        <label htmlFor="e-message" className={label}>Message (optional)</label>
        <textarea id="e-message" name="message" rows={3} className={field} />
        {err("message")}
      </div>

      <div className="flex flex-wrap items-center gap-6">
        <button
          type="submit"
          disabled={status === "sending"}
          className="border border-[#f3efe6] px-8 py-3 text-xs uppercase tracking-[0.3em] text-[#f3efe6] transition-colors hover:bg-[#f3efe6] hover:text-[#0b0b0c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f3efe6] disabled:opacity-50"
        >
          {status === "sending" ? "Sending…" : "Send enquiry"}
        </button>
        <p id="enquiry-status" role="status" aria-live="polite" className={`text-sm ${status === "error" ? "text-[#e6b8b0]" : "text-[#c9ccd1]"}`}>
          {status === "ok" || status === "error" ? message : ""}
        </p>
      </div>
    </form>
  );
}
