"use client";

import { useEffect, useState } from "react";
import { MenuItemDTO } from "@/types/cafe";
import { buildWhatsAppUrl, formatINR } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface MenuSectionProps {
  initialItems: MenuItemDTO[];
  cafeName: string;
  whatsappNumber: string;
}

const CATEGORIES = [
  { key: "all", label: "All" },
  { key: "drinks", label: "Chai & Filter Kaapi" },
  { key: "snacks", label: "Snacks & Chaats" },
  { key: "bakery", label: "Bakery & Sweets" },
] as const;

export function MenuSection({
  initialItems,
  cafeName,
  whatsappNumber,
}: MenuSectionProps) {
  const [items, setItems] = useState<MenuItemDTO[]>(initialItems);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    let ignore = false;
    async function loadMenu() {
      setLoading(true);
      try {
        const query =
          activeCategory === "all"
            ? "/api/menu"
            : `/api/menu?category=${encodeURIComponent(activeCategory)}`;
        const res = await fetch(query, { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (!ignore && Array.isArray(data.items)) {
          setItems(data.items);
        }
      } catch {
        // Keep initial SSR items if network hiccups
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    loadMenu();
    return () => {
      ignore = true;
    };
  }, [activeCategory]);

  const expressOrderUrl = buildWhatsAppUrl(
    whatsappNumber,
    `Namaste ${cafeName}! ☕ I'd like to place an express takeaway order:\n• 2x Kadak Masala Chai (₹45)\n• 1x Bun Maska & Irani Chai Combo (₹85)\n\nPickup in ~15 mins.`
  );

  return (
    <section
      id="menu"
      className="py-16 sm:py-24 bg-sand-100/80 border-y border-sand-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-terracotta-600">
              Freshly Brewed &amp; Baked
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-950 mt-1">
              Cafe Menu Highlights
            </h2>
            <p className="text-roast-800 text-sm sm:text-base mt-2 max-w-xl">
              Tap any item to send an instant pre-filled WhatsApp takeaway
              order, or reserve a table to enjoy hot snacks with your gang.
            </p>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap p-1.5 rounded-2xl bg-sand-200/90 border border-sand-300 self-start gap-1">
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setActiveCategory(cat.key)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    isActive
                      ? "bg-espresso-900 text-cream-50 shadow-sm"
                      : "text-roast-800 hover:text-espresso-950 hover:bg-cream-50/60"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Menu Cards Grid */}
        {loading && items.length === 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-56 rounded-3xl bg-white/70 border border-sand-200 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => {
              const priceLabel = formatINR(item.price);
              const itemWaUrl = buildWhatsAppUrl(
                whatsappNumber,
                `Namaste ${cafeName}! ☕ I'd like to order:\n• 1x ${item.name} (${priceLabel})\n\nPickup time: In ~15 mins`
              );

              return (
                <article
                  key={item.id}
                  className={`rounded-3xl bg-white p-6 border border-sand-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 ${
                    !item.isAvailable ? "opacity-75" : ""
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-terracotta-100 text-terracotta-700">
                          {item.tag}
                        </span>
                        {!item.isAvailable && (
                          <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-red-100 text-red-700">
                            Out of Stock
                          </span>
                        )}
                      </div>
                      <span className="font-serif text-lg font-bold text-espresso-900">
                        {priceLabel}
                      </span>
                    </div>

                    <h3 className="font-serif text-xl font-bold text-espresso-950">
                      {item.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-roast-700 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-cream-200">
                    {item.isAvailable ? (
                      <a
                        href={itemWaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 px-4 rounded-xl bg-cream-100 hover:bg-cardamom-600 text-espresso-900 hover:text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 border border-sand-200 hover:border-cardamom-600"
                      >
                        <span>Order on WhatsApp</span>
                        <WhatsAppIcon className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="w-full py-2.5 px-4 rounded-xl bg-sand-100 text-espresso-600 font-semibold text-xs cursor-not-allowed border border-sand-200"
                      >
                        Currently Sold Out for Today
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Express Banner */}
        <div className="mt-10 rounded-3xl bg-espresso-900 text-cream-50 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-1.5 text-center md:text-left">
            <div className="inline-flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider">
              <span>Skip the Evening Rush</span>
            </div>
            <h3 className="font-serif text-2xl font-bold">
              Order Ahead via WhatsApp Express
            </h3>
            <p className="text-sand-200 text-sm max-w-xl">
              Send your chai, filter kaapi &amp; snack box order directly to our
              counter. Ready for pickup in 10–15 minutes with zero app
              downloads.
            </p>
          </div>
          <a
            href={expressOrderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-cardamom-600 hover:bg-cardamom-700 text-white font-bold text-sm shadow-lg transition-all border border-emerald-400/30"
          >
            <WhatsAppIcon className="w-5 h-5" />
            <span>Start WhatsApp Order</span>
          </a>
        </div>
      </div>
    </section>
  );
}
