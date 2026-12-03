"use client";

import { useState, FormEvent } from "react";
import { Check, CheckCircle2, X } from "lucide-react";
import { InquiryDTO } from "@/types/cafe";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface BookingSectionProps {
  cafeName: string;
  whatsappNumber: string;
}

const INQUIRY_TYPES = [
  "Table Reservation",
  "Office / Event Catering",
  "Private Birthday High-Tea",
] as const;

const TIME_SLOTS = [
  { value: "08:30", label: "08:30 AM (Morning Filter Kaapi)" },
  { value: "10:30", label: "10:30 AM (Breakfast & Puffs)" },
  { value: "13:00", label: "01:00 PM (Afternoon Lunch)" },
  { value: "17:00", label: "05:00 PM (Evening Chai & Chaat)" },
  { value: "19:30", label: "07:30 PM (Dinner & Rolls)" },
  { value: "21:00", label: "09:00 PM (Post-Dinner Dessert & Tea)" },
];

function getDefaultDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
}

function getTodayDate(): string {
  return new Date().toISOString().split("T")[0];
}

export function BookingSection({
  cafeName,
  whatsappNumber,
}: BookingSectionProps) {
  const [inquiryType, setInquiryType] =
    useState<(typeof INQUIRY_TYPES)[number]>("Table Reservation");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [guests, setGuests] = useState<number>(2);
  const [date, setDate] = useState<string>(getDefaultDate);
  const [time, setTime] = useState<string>("17:00");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedInquiry, setConfirmedInquiry] = useState<InquiryDTO | null>(
    null
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const bookingDateIso = new Date(`${date}T${time}:00+05:30`).toISOString();

      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          phone,
          email: email.trim() || undefined,
          inquiryType,
          bookingDate: bookingDateIso,
          guests: Number(guests),
          notes: notes.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not submit your inquiry.");
        return;
      }

      setConfirmedInquiry(data.inquiry);
      setCustomerName("");
      setPhone("");
      setEmail("");
      setNotes("");
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function buildDraftWhatsAppUrl(): string {
    const slotLabel =
      TIME_SLOTS.find((t) => t.value === time)?.label || time;
    const msg =
      `Namaste ${cafeName}! 🙏 I'd like to request a *${inquiryType}*:\n` +
      `• Name: ${customerName || "Guest"}\n` +
      `• Guests: ${guests}\n` +
      `• Date & Time: ${date} at ${slotLabel}\n` +
      (notes.trim() ? `• Notes: ${notes.trim()}` : "");
    return buildWhatsAppUrl(whatsappNumber, msg);
  }

  function buildConfirmedWhatsAppUrl(lead: InquiryDTO): string {
    const formattedDate = new Date(lead.bookingDate).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata",
    });
    const msg =
      `Namaste ${cafeName}! 🙏 I just submitted a *${lead.inquiryType}* (Ref: *${lead.referenceCode}*):\n` +
      `• Name: ${lead.customerName}\n` +
      `• Phone: ${lead.phone}\n` +
      `• Guests: ${lead.guests}\n` +
      `• Date & Time: ${formattedDate}\n` +
      (lead.notes ? `• Notes: ${lead.notes}` : "");
    return buildWhatsAppUrl(whatsappNumber, msg);
  }

  return (
    <section id="booking" className="py-16 sm:py-24 bg-cream-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Info Panel */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-terracotta-600">
                Reserve &amp; Inquire
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-950 mt-1">
                Book a Table or Plan a Gathering
              </h2>
              <p className="text-roast-800 text-sm sm:text-base mt-3 leading-relaxed">
                Whether it&apos;s an evening chai adda with friends, a family
                birthday high-tea, or office snack box catering, share your
                details and our team will confirm right away.
              </p>
            </div>

            <div className="space-y-3.5">
              <div className="p-4 rounded-2xl bg-sand-100 border border-sand-200 flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-terracotta-100 text-terracotta-700 flex items-center justify-center shrink-0 font-bold text-sm">
                  1
                </div>
                <div>
                  <h4 className="font-semibold text-espresso-900 text-sm">
                    Instant Table Reservations
                  </h4>
                  <p className="text-xs text-roast-700 mt-0.5">
                    Cozy indoor sofa booths or breezy courtyard verandah seating.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-sand-100 border border-sand-200 flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-terracotta-100 text-terracotta-700 flex items-center justify-center shrink-0 font-bold text-sm">
                  2
                </div>
                <div>
                  <h4 className="font-semibold text-espresso-900 text-sm">
                    Private Birthday High-Tea &amp; Book Clubs
                  </h4>
                  <p className="text-xs text-roast-700 mt-0.5">
                    Host up to 35 guests with custom chaat &amp; chai live
                    counters.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-sand-100 border border-sand-200 flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-terracotta-100 text-terracotta-700 flex items-center justify-center shrink-0 font-bold text-sm">
                  3
                </div>
                <div>
                  <h4 className="font-semibold text-espresso-900 text-sm">
                    Office High-Tea &amp; Snack Box Catering
                  </h4>
                  <p className="text-xs text-roast-700 mt-0.5">
                    Hot masala chai flasks, veg puffs, samosas &amp; eggless tea
                    cakes delivered fresh across Indiranagar &amp; Koramangala.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-cardamom-50 border border-cardamom-100 space-y-2">
              <div className="flex items-center gap-2 text-cardamom-700 font-semibold text-xs uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-cardamom-600" />
                <span>Instant WhatsApp Sync</span>
              </div>
              <p className="text-xs text-cardamom-700/90 leading-relaxed">
                After submitting the form, you&apos;ll receive a reference ID (
                <code className="font-semibold">LD-xxx</code>) and a one-tap
                button to forward your summary straight to our host desk on
                WhatsApp.
              </p>
            </div>
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-sand-200 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand-200 pb-4">
                <div>
                  <h3 className="font-serif text-xl font-bold text-espresso-900">
                    Reservation &amp; Inquiry Form
                  </h3>
                  <p className="text-xs text-roast-700">
                    Fields marked with * are required
                  </p>
                </div>
                <span className="text-xs font-medium px-3 py-1 rounded-full bg-sand-100 text-espresso-800 border border-sand-200">
                  No Prepayment Needed
                </span>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium"
                >
                  {errorMsg}
                </div>
              )}

              {/* Inquiry Type Selector */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-roast-800 mb-2">
                  Inquiry Type *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {INQUIRY_TYPES.map((typeOption) => {
                    const selected = inquiryType === typeOption;
                    return (
                      <button
                        key={typeOption}
                        type="button"
                        onClick={() => setInquiryType(typeOption)}
                        className={`text-center py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-all ${
                          selected
                            ? "bg-espresso-900 text-cream-50 border-espresso-900 shadow-sm"
                            : "bg-cream-50 text-roast-800 border-sand-300 hover:bg-sand-100"
                        }`}
                      >
                        {typeOption}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Name & Phone */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="customerName"
                    className="block text-xs font-semibold text-espresso-800 mb-1.5"
                  >
                    Full Name *
                  </label>
                  <input
                    id="customerName"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g., Arjun Malhotra"
                    className="w-full px-4 py-3 rounded-xl bg-cream-50 border border-sand-300 text-espresso-900 placeholder-espresso-600/50 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500 focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <label
                    htmlFor="phone"
                    className="block text-xs font-semibold text-espresso-800 mb-1.5"
                  >
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g., +91 98765 43210"
                    className="w-full px-4 py-3 rounded-xl bg-cream-50 border border-sand-300 text-espresso-900 placeholder-espresso-600/50 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              {/* Email & Guests */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs font-semibold text-espresso-800 mb-1.5"
                  >
                    Email Address (Optional)
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="arjun@example.in"
                    className="w-full px-4 py-3 rounded-xl bg-cream-50 border border-sand-300 text-espresso-900 placeholder-espresso-600/50 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500 focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <label
                    htmlFor="guests"
                    className="block text-xs font-semibold text-espresso-800 mb-1.5"
                  >
                    Number of Guests *
                  </label>
                  <input
                    id="guests"
                    type="number"
                    min={1}
                    max={500}
                    required
                    value={guests}
                    onChange={(e) =>
                      setGuests(Math.max(1, Number(e.target.value) || 1))
                    }
                    className="w-full px-4 py-3 rounded-xl bg-cream-50 border border-sand-300 text-espresso-900 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              {/* Date & Time */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="bookingDate"
                    className="block text-xs font-semibold text-espresso-800 mb-1.5"
                  >
                    Preferred Date *
                  </label>
                  <input
                    id="bookingDate"
                    type="date"
                    required
                    min={getTodayDate()}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-cream-50 border border-sand-300 text-espresso-900 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500 focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <label
                    htmlFor="bookingTime"
                    className="block text-xs font-semibold text-espresso-800 mb-1.5"
                  >
                    Preferred Time *
                  </label>
                  <select
                    id="bookingTime"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-cream-50 border border-sand-300 text-espresso-900 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500 focus:border-transparent transition-all"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot.value} value={slot.value}>
                        {slot.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label
                  htmlFor="notes"
                  className="block text-xs font-semibold text-espresso-800 mb-1.5"
                >
                  Occasion, Seating Preference, or Jain / Dietary Notes
                </label>
                <textarea
                  id="notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Verandah table for evening rain, less sugar in chai, Jain preparation for sandwiches, or office snack box count..."
                  className="w-full px-4 py-3 rounded-xl bg-cream-50 border border-sand-300 text-espresso-900 placeholder-espresso-600/50 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500 focus:border-transparent transition-all"
                />
              </div>

              {/* Submit & Direct WhatsApp */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3.5 px-6 rounded-2xl bg-terracotta-500 hover:bg-terracotta-600 disabled:opacity-60 text-white font-semibold text-sm sm:text-base shadow-lg shadow-terracotta-500/20 transition-all flex items-center justify-center gap-2"
                >
                  <span>
                    {submitting ? "Submitting..." : "Confirm Inquiry"}
                  </span>
                  <Check className="w-4 h-4" />
                </button>
                <a
                  href={buildDraftWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3.5 px-5 rounded-2xl border border-cardamom-600/35 bg-cardamom-50 hover:bg-cardamom-600 text-cardamom-700 hover:text-white font-semibold text-sm transition-all flex items-center justify-center gap-2"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>Send via WhatsApp</span>
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmedInquiry && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-confirmed-title"
          className="fixed inset-0 z-50 bg-espresso-950/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-3xl bg-cream-50 border border-sand-300 shadow-2xl overflow-hidden">
            <div className="bg-espresso-900 text-cream-50 px-6 py-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-cardamom-600 text-white flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h3
                    id="booking-confirmed-title"
                    className="font-serif text-lg font-bold leading-tight"
                  >
                    Inquiry Confirmed!
                  </h3>
                  <p className="text-xs text-sand-200 mt-0.5">
                    Reference ID:{" "}
                    <span className="font-mono font-bold text-white">
                      {confirmedInquiry.referenceCode}
                    </span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setConfirmedInquiry(null)}
                aria-label="Close confirmation"
                className="p-1.5 rounded-lg text-sand-200 hover:text-white hover:bg-espresso-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm text-roast-800 leading-relaxed">
                Dhanyavaad,{" "}
                <strong className="text-espresso-950">
                  {confirmedInquiry.customerName}
                </strong>
                ! Your{" "}
                <strong className="text-espresso-950">
                  {confirmedInquiry.inquiryType}
                </strong>{" "}
                for{" "}
                <strong className="text-espresso-950">
                  {confirmedInquiry.guests}{" "}
                  {confirmedInquiry.guests === 1 ? "guest" : "guests"}
                </strong>{" "}
                has been saved.
              </p>

              <div className="rounded-2xl bg-white border border-sand-200 p-4 text-xs space-y-1.5 text-roast-800">
                <div className="flex justify-between">
                  <span className="text-roast-600">Reference Code</span>
                  <span className="font-mono font-bold text-espresso-950">
                    {confirmedInquiry.referenceCode}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-roast-600">Date &amp; Time</span>
                  <span className="font-semibold text-espresso-950">
                    {new Date(confirmedInquiry.bookingDate).toLocaleString(
                      "en-IN",
                      {
                        dateStyle: "medium",
                        timeStyle: "short",
                        timeZone: "Asia/Kolkata",
                      }
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-roast-600">Phone</span>
                  <span className="font-semibold text-espresso-950">
                    {confirmedInquiry.phone}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <a
                  href={buildConfirmedWhatsAppUrl(confirmedInquiry)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-3 px-4 rounded-xl bg-cardamom-600 hover:bg-cardamom-700 text-white font-bold text-sm text-center transition-colors inline-flex items-center justify-center gap-2"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>Send via WhatsApp →</span>
                </a>
                <button
                  type="button"
                  onClick={() => setConfirmedInquiry(null)}
                  className="py-3 px-4 rounded-xl bg-sand-200 hover:bg-sand-300 text-espresso-900 font-semibold text-sm transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
