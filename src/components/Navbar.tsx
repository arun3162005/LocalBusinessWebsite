"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, Menu, X } from "lucide-react";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

interface NavbarProps {
  cafeName: string;
  tagline: string;
  whatsappNumber: string;
}

export function Navbar({ cafeName, tagline, whatsappNumber }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const generalOrderUrl = buildWhatsAppUrl(
    whatsappNumber,
    `Namaste ${cafeName}! ☕ I'd like to place a quick pickup order:\n• 2x Kadak Masala Chai (₹45 each)\n• 1x Bun Maska & Irani Chai Combo (₹85)\n\nPickup in ~15 mins.`
  );

  return (
    <header className="sticky top-0 z-40 bg-cream-50/95 backdrop-blur-md border-b border-sand-200 transition-all">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Brand Logo */}
          <a href="#top" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-espresso-900 text-cream-50 flex items-center justify-center shadow-sm group-hover:bg-terracotta-500 transition-colors">
              <svg
                className="w-6 h-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
                <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
                <line x1="6" y1="2" x2="6" y2="4" />
                <line x1="10" y1="2" x2="10" y2="4" />
                <line x1="14" y1="2" x2="14" y2="4" />
              </svg>
            </div>
            <div>
              <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-espresso-900 block leading-none">
                {cafeName}
              </span>
              <span className="text-[11px] uppercase tracking-widest text-terracotta-600 font-semibold">
                {tagline}
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-roast-800">
            <a
              href="#menu"
              className="hover:text-terracotta-600 transition-colors"
            >
              Menu
            </a>
            <a
              href="#booking"
              className="hover:text-terracotta-600 transition-colors"
            >
              Reservations
            </a>
            <a
              href="#reviews"
              className="hover:text-terracotta-600 transition-colors"
            >
              Reviews
            </a>
            <a
              href="#location"
              className="hover:text-terracotta-600 transition-colors"
            >
              Hours &amp; Map
            </a>
            <Link
              href="/admin"
              className="text-espresso-700 hover:text-espresso-950 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-sand-200/70 transition-colors text-xs font-semibold"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Staff / Admin</span>
            </Link>
          </nav>

          {/* Desktop CTAs */}
          <div className="hidden sm:flex items-center gap-3">
            <a
              href={generalOrderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-cardamom-600/30 bg-cardamom-50 text-cardamom-700 hover:bg-cardamom-600 hover:text-white text-sm font-semibold transition-all"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>Order on WhatsApp</span>
            </a>
            <a
              href="#booking"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white text-sm font-semibold shadow-sm transition-all"
            >
              <span>Book a Table</span>
            </a>
          </div>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close Menu" : "Open Menu"}
            aria-expanded={mobileOpen}
            className="md:hidden p-2.5 rounded-xl text-espresso-900 hover:bg-sand-200 transition-colors"
          >
            {mobileOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-cream-100 border-b border-sand-200 px-4 pt-3 pb-5 space-y-2.5 shadow-lg">
          <a
            href="#menu"
            onClick={() => setMobileOpen(false)}
            className="block py-2.5 px-3 rounded-xl font-medium text-espresso-800 hover:bg-sand-200"
          >
            Curated Menu
          </a>
          <a
            href="#booking"
            onClick={() => setMobileOpen(false)}
            className="block py-2.5 px-3 rounded-xl font-medium text-espresso-800 hover:bg-sand-200"
          >
            Book a Table &amp; Catering
          </a>
          <a
            href="#reviews"
            onClick={() => setMobileOpen(false)}
            className="block py-2.5 px-3 rounded-xl font-medium text-espresso-800 hover:bg-sand-200"
          >
            Customer Reviews
          </a>
          <a
            href="#location"
            onClick={() => setMobileOpen(false)}
            className="block py-2.5 px-3 rounded-xl font-medium text-espresso-800 hover:bg-sand-200"
          >
            Location &amp; Hours
          </a>
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="w-full text-left py-2.5 px-3 rounded-xl font-semibold text-espresso-800 hover:bg-sand-200 flex items-center justify-between"
          >
            <span className="inline-flex items-center gap-2">
              <Lock className="w-4 h-4 text-terracotta-600" />
              Staff / Admin Portal
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-espresso-900 text-cream-50">
              PIN
            </span>
          </Link>
          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <a
              href="#booking"
              onClick={() => setMobileOpen(false)}
              className="text-center py-3 px-4 rounded-xl bg-terracotta-500 text-white font-semibold text-sm shadow-sm"
            >
              Book a Table
            </a>
            <a
              href={generalOrderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-center py-3 px-4 rounded-xl bg-cardamom-600 text-white font-semibold text-sm shadow-sm"
            >
              WhatsApp Order
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
