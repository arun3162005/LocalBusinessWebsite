"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

interface WhatsAppWidgetProps {
  cafeName: string;
  whatsappNumber: string;
}

export function WhatsAppWidget({
  cafeName,
  whatsappNumber,
}: WhatsAppWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);

  const orderUrl = buildWhatsAppUrl(
    whatsappNumber,
    `Namaste ${cafeName}! ☕ I'd like to place a takeaway order for Chai, Filter Kaapi & Bakery items.`
  );
  const tableUrl = buildWhatsAppUrl(
    whatsappNumber,
    `Namaste ${cafeName}! 🪑 I'd like to check table availability for today.`
  );

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {isOpen && (
        <div className="mb-3 w-72 sm:w-80 rounded-2xl bg-white shadow-2xl border border-sand-200 overflow-hidden animate-in fade-in slide-in-from-bottom-2">
          <div className="bg-cardamom-700 text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center font-serif font-bold text-sm">
                R&amp;C
              </div>
              <div>
                <p className="font-semibold text-sm leading-tight">
                  {cafeName}
                </p>
                <p className="text-[11px] text-cardamom-100 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300" />
                  Replies in ~3 mins
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close WhatsApp Chat"
              className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-4 bg-cream-50 space-y-3">
            <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm border border-sand-200 text-xs text-espresso-800 leading-relaxed">
              Namaste! 🙏 Want to reserve a verandah table for evening chai,
              pre-order hot puffs &amp; filter kaapi, or ask about Jain /
              eggless options?
            </div>
            <div className="space-y-2">
              <a
                href={orderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-center py-2.5 px-3 rounded-xl bg-cardamom-600 hover:bg-cardamom-700 text-white font-semibold text-xs transition-colors"
              >
                ☕ Order Chai, Kaapi &amp; Snacks
              </a>
              <a
                href={tableUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-center py-2.5 px-3 rounded-xl bg-white hover:bg-sand-100 text-espresso-900 border border-sand-300 font-semibold text-xs transition-colors"
              >
                🪑 Quick Table Inquiry
              </a>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Chat on WhatsApp"
        className="whatsapp-float flex items-center gap-2.5 px-4 py-3.5 rounded-full bg-cardamom-600 hover:bg-cardamom-700 text-white shadow-xl shadow-espresso-900/25 transition-all"
      >
        <WhatsAppIcon className="w-6 h-6" />
        <span className="font-semibold text-sm hidden sm:inline">
          WhatsApp Us
        </span>
      </button>
    </div>
  );
}
