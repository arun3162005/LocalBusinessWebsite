"use client";

import Link from "next/link";
import { Calendar, Clock, ExternalLink, Lock, MapPin, ParkingSquare, Phone } from "lucide-react";
import { CafeConfigDTO, MenuItemDTO } from "@/types/cafe";
import { buildWhatsAppUrl, formatDisplayPhone } from "@/lib/whatsapp";
import { Navbar } from "./Navbar";
import { MenuSection } from "./MenuSection";
import { BookingSection } from "./BookingSection";
import { WhatsAppWidget } from "./WhatsAppWidget";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface StorefrontClientProps {
  config: CafeConfigDTO;
  initialMenu: MenuItemDTO[];
}

const REVIEWS = [
  {
    initials: "RM",
    avatarClass: "bg-terracotta-500",
    name: "Rohan Menon",
    meta: "Local Guide • 2 weeks ago",
    quote:
      "The Brass-Pot Filter Kaapi paired with flaky Paneer Puffs is my daily morning ritual. Reserved a verandah table online for Sunday family adda and the service was super warm.",
  },
  {
    initials: "PS",
    avatarClass: "bg-cardamom-600",
    name: "Priya Subramanian",
    meta: "Evening Regular • 1 month ago",
    quote:
      "Their WhatsApp express order feature is a lifesaver! I send my Bun Maska, Irani Chai, and Samosa Chaat order before leaving office and pick it up piping hot without waiting.",
  },
  {
    initials: "SK",
    avatarClass: "bg-roast-700",
    name: "Siddharth Kulkarni",
    meta: "Corporate Catering • 3 weeks ago",
    quote:
      "Ordered 30 high-tea snack boxes for our team workshop—Mumbai Masala Toast Sandwiches, Osmania Biscuits, and hot Kadak Chai flasks. Everything arrived right on time!",
  },
];

export function StorefrontClient({
  config,
  initialMenu,
}: StorefrontClientProps) {
  const heroOrderUrl = buildWhatsAppUrl(
    config.whatsappNumber,
    `Namaste ${config.cafeName}! ☕ I'd like to place a takeaway order for Chai, Filter Kaapi & Bakery items.`
  );
  const comboOrderUrl = buildWhatsAppUrl(
    config.whatsappNumber,
    `Namaste ${config.cafeName}! ☕ I'd like to order:\n• 1x Bun Maska & Irani Chai Combo (₹85)\n\nPickup in ~15 mins.`
  );

  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    config.address
  )}`;
  const telHref = `tel:+${config.whatsappNumber.replace(/\D/g, "")}`;
  const displayPhone = formatDisplayPhone(config.whatsappNumber);

  return (
    <div className="min-h-screen flex flex-col bg-cream-100 text-espresso-900">
      {/* Top Announcement Bar */}
      <div className="bg-espresso-900 text-cream-100 text-xs sm:text-sm py-2 px-4 text-center">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>
              Open: <strong>{config.hours}</strong>
            </span>
          </span>
          <span className="hidden sm:inline text-espresso-600">|</span>
          <span>
            Hot Bun Maska, Fresh Veg Puffs &amp; Brass-Pot Filter Kaapi served
            all day
          </span>
        </div>
      </div>

      {/* Sticky Header */}
      <Navbar
        cafeName={config.cafeName}
        tagline={config.tagline}
        whatsappNumber={config.whatsappNumber}
      />

      <main className="flex-1">
        {/* Hero Section */}
        <section
          id="top"
          className="relative overflow-hidden pt-8 pb-16 sm:pt-14 sm:pb-24"
        >
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-terracotta-100/70 blur-3xl -z-10" />
          <div className="absolute top-1/2 -left-24 w-80 h-80 rounded-full bg-sand-200/90 blur-3xl -z-10" />

          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Copy */}
              <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sand-200/80 border border-sand-300 text-espresso-800 text-xs sm:text-sm font-medium">
                  <span className="text-terracotta-600 font-bold">★ 4.9</span>
                  <span>
                    Loved by 650+ Indiranagar chai &amp; kaapi regulars
                  </span>
                </div>

                <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-espresso-950 leading-[1.12] tracking-tight">
                  Brass-Pot Filter Kaapi &amp;{" "}
                  <span className="text-terracotta-600 italic">
                    Kadak Masala Chai
                  </span>{" "}
                  Mornings.
                </h1>

                <p className="text-base sm:text-lg text-roast-800 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                  Step into our cozy neighborhood adda on 12th Main,
                  Indiranagar. Enjoy Chikmagalur filter kaapi, freshly brewed
                  ginger-tulsi chai, flaky bakery puffs, and Mumbai-style
                  toasted sandwiches—book a table or order ahead on WhatsApp.
                </p>

                {/* Primary Hero CTAs */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3.5 pt-2">
                  <a
                    href="#booking"
                    className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-terracotta-500 hover:bg-terracotta-600 text-white font-semibold text-base shadow-lg shadow-terracotta-500/20 transition-all hover:-translate-y-0.5"
                  >
                    <Calendar className="w-5 h-5" />
                    <span>Book a Table</span>
                  </a>

                  <a
                    href={heroOrderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-espresso-900 hover:bg-roast-800 text-cream-50 font-semibold text-base shadow-md transition-all hover:-translate-y-0.5"
                  >
                    <WhatsAppIcon className="w-5 h-5 text-emerald-400" />
                    <span>Order on WhatsApp</span>
                  </a>
                </div>

                {/* Quick Trust Highlights */}
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-sand-200 max-w-lg mx-auto lg:mx-0">
                  <div>
                    <p className="font-serif text-xl sm:text-2xl font-bold text-espresso-900">
                      100%
                    </p>
                    <p className="text-xs text-roast-700">
                      Chikmagalur Peaberry
                    </p>
                  </div>
                  <div>
                    <p className="font-serif text-xl sm:text-2xl font-bold text-espresso-900">
                      Eggless
                    </p>
                    <p className="text-xs text-roast-700">
                      Fresh Neighborhood Bakes
                    </p>
                  </div>
                  <div>
                    <p className="font-serif text-xl sm:text-2xl font-bold text-espresso-900">
                      Cozy
                    </p>
                    <p className="text-xs text-roast-700">
                      Verandah &amp; Indoor Adda
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Showcase Card */}
              <div className="lg:col-span-5">
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-espresso-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=80"
                    alt="Warm interior of The Roast and Crumb neighborhood cafe in Indiranagar"
                    className="w-full h-[380px] sm:h-[460px] object-cover opacity-95"
                  />
                  <div className="absolute bottom-4 left-4 right-4 bg-cream-50/95 backdrop-blur-md p-4 sm:p-5 rounded-2xl shadow-lg border border-sand-200">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-terracotta-600">
                          All-Day Adda Combo
                        </span>
                        <h3 className="font-serif text-lg font-bold text-espresso-900">
                          Bun Maska &amp; Irani Chai Combo
                        </h3>
                        <p className="text-xs text-roast-700 mt-0.5">
                          Soft buttered fruit bun with creamy dum chai • ₹85
                        </p>
                      </div>
                      <a
                        href={comboOrderUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 px-3.5 py-2 rounded-xl bg-espresso-900 hover:bg-terracotta-600 text-cream-50 text-xs font-semibold transition-colors"
                      >
                        Quick Order
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Filterable Menu Section */}
        <MenuSection
          initialItems={initialMenu}
          cafeName={config.cafeName}
          whatsappNumber={config.whatsappNumber}
        />

        {/* Booking & Catering Lead Form */}
        <BookingSection
          cafeName={config.cafeName}
          whatsappNumber={config.whatsappNumber}
        />

        {/* Customer Reviews */}
        <section
          id="reviews"
          className="py-16 sm:py-24 bg-espresso-900 text-cream-50"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs font-bold uppercase tracking-widest text-terracotta-500">
                Neighborhood Love
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold mt-1">
                What Our Regulars Say
              </h2>
              <p className="text-sand-200 text-sm sm:text-base mt-2">
                Over 650 five-star reviews from morning walkers, college gangs,
                remote workers, and Indiranagar families.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {REVIEWS.map((review) => (
                <article
                  key={review.name}
                  className="p-6 rounded-3xl bg-roast-800/70 border border-espresso-700 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div
                      className="flex items-center gap-1 text-amber-400 text-sm"
                      aria-label="5 out of 5 stars"
                    >
                      ★★★★★
                    </div>
                    <p className="text-cream-100 text-sm leading-relaxed">
                      “{review.quote}”
                    </p>
                  </div>
                  <div className="flex items-center gap-3 pt-3 border-t border-espresso-700/80">
                    <div
                      className={`w-10 h-10 rounded-full ${review.avatarClass} text-white font-bold flex items-center justify-center text-sm`}
                    >
                      {review.initials}
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-white">
                        {review.name}
                      </p>
                      <p className="text-xs text-sand-200">{review.meta}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Google Maps & Location */}
        <section id="location" className="py-16 sm:py-24 bg-cream-50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-terracotta-600">
                    Visit Our Adda
                  </span>
                  <h2 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-950 mt-1">
                    Hours &amp; Location
                  </h2>
                </div>

                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-sand-200 text-espresso-900 flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-espresso-900">Address</h4>
                      <p className="text-roast-800 mt-0.5 leading-relaxed">
                        {config.address}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-sand-200 text-espresso-900 flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-espresso-900">
                        Opening Hours
                      </h4>
                      <p className="text-roast-800 mt-0.5 font-medium">
                        {config.hours}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-sand-200 text-espresso-900 flex items-center justify-center shrink-0">
                      <ParkingSquare className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-espresso-900">
                        Parking &amp; Metro Access
                      </h4>
                      <p className="text-roast-800 mt-0.5">
                        Dedicated two-wheeler &amp; car parking along 12th Main.
                        5-minute walk from Indiranagar Metro Station.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-3">
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-espresso-900 hover:bg-terracotta-600 text-cream-50 font-semibold text-sm transition-colors"
                  >
                    <span>Get Directions</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <a
                    href={telHref}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-sand-300 bg-sand-100 hover:bg-sand-200 text-espresso-900 font-semibold text-sm transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Call {displayPhone}</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="rounded-3xl overflow-hidden shadow-xl border-4 border-white bg-sand-200 h-[340px] sm:h-[420px]">
                  <iframe
                    title={`${config.cafeName} Indiranagar Bengaluru Location Map`}
                    src={config.mapEmbedUrl}
                    className="w-full h-full border-0"
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-espresso-950 text-sand-200 py-12 border-t border-espresso-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-espresso-800">
            <div>
              <span className="font-serif text-2xl font-bold text-white">
                {config.cafeName}
              </span>
              <p className="text-xs text-sand-300 mt-1">{config.tagline}</p>
            </div>
            <div className="flex flex-wrap items-center gap-5 text-sm">
              <a href="#menu" className="hover:text-white transition-colors">
                Menu
              </a>
              <a
                href="#booking"
                className="hover:text-white transition-colors"
              >
                Reservations
              </a>
              <a
                href="#reviews"
                className="hover:text-white transition-colors"
              >
                Reviews
              </a>
              <a
                href="#location"
                className="hover:text-white transition-colors"
              >
                Location
              </a>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-espresso-800 hover:bg-espresso-700 text-cream-100 text-xs font-semibold border border-espresso-700 transition-colors"
              >
                <Lock className="w-3.5 h-3.5 text-terracotta-500" />
                <span>Staff / Admin Portal</span>
              </Link>
            </div>
          </div>
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-sand-300/75">
            <p>
              © {new Date().getFullYear()} {config.cafeName} Cafe &amp; Bakery.
              All rights reserved.
            </p>
            <p>Indiranagar, Bengaluru</p>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Widget */}
      <WhatsAppWidget
        cafeName={config.cafeName}
        whatsappNumber={config.whatsappNumber}
      />
    </div>
  );
}
