"use client";

import { useState, useEffect, FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Coffee,
  Download,
  Edit3,
  Lock,
  LogOut,
  Plus,
  Search,
  Settings,
  Trash2,
  Users,
} from "lucide-react";
import {
  CafeConfigDTO,
  InquiryDTO,
  InquiryKpis,
  MenuItemDTO,
} from "@/types/cafe";
import { formatINR } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface AdminUserInfo {
  sub: string;
  email: string;
  name: string;
  role: string;
}

interface AdminDashboardClientProps {
  initialUser: AdminUserInfo | null;
  initialConfig: CafeConfigDTO;
}

const STATUS_BADGE: Record<string, string> = {
  New: "bg-amber-100 text-amber-800 border-amber-200",
  Confirmed: "bg-cardamom-100 text-cardamom-700 border-cardamom-200",
  Completed: "bg-sand-200 text-espresso-800 border-sand-300",
  Cancelled: "bg-red-100 text-red-700 border-red-200",
};

const CATEGORY_LABELS: Record<string, string> = {
  drinks: "Chai & Filter Kaapi",
  snacks: "Snacks & Chaats",
  bakery: "Bakery & Sweets",
};

export function AdminDashboardClient({
  initialUser,
  initialConfig,
}: AdminDashboardClientProps) {
  const [user, setUser] = useState<AdminUserInfo | null>(initialUser);
  const [loginMode, setLoginMode] = useState<"pin" | "password">("pin");
  const [pin, setPin] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<"leads" | "menu" | "settings">(
    "leads"
  );

  // Leads state
  const [inquiries, setInquiries] = useState<InquiryDTO[]>([]);
  const [kpis, setKpis] = useState<InquiryKpis>({
    total: 0,
    newCount: 0,
    confirmedCount: 0,
    completedCount: 0,
    cancelledCount: 0,
    expectedGuests: 0,
  });
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [leadsLoading, setLeadsLoading] = useState(false);

  // Menu state
  const [menuItems, setMenuItems] = useState<MenuItemDTO[]>([]);
  const [menuLoading, setMenuLoading] = useState(false);
  const [editingMenuId, setEditingMenuId] = useState<number | null>(null);
  const [menuForm, setMenuForm] = useState({
    name: "",
    category: "drinks",
    price: "",
    tag: "",
    description: "",
    isAvailable: true,
  });
  const [menuMsg, setMenuMsg] = useState<string | null>(null);

  // Config state
  const [configForm, setConfigForm] = useState<CafeConfigDTO>(initialConfig);
  const [configMsg, setConfigMsg] = useState<string | null>(null);
  const [configSaving, setConfigSaving] = useState(false);

  async function fetchInquiries(filter = statusFilter, query = searchQuery) {
    setLeadsLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter && filter !== "All") params.set("status", filter);
      if (query.trim()) params.set("q", query.trim());
      const res = await fetch(`/api/inquiries?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.status === 401) {
        setUser(null);
        return;
      }
      const data = await res.json();
      if (res.ok) {
        setInquiries(data.inquiries || []);
        if (data.kpis) setKpis(data.kpis);
      }
    } finally {
      setLeadsLoading(false);
    }
  }

  async function fetchMenu() {
    setMenuLoading(true);
    try {
      const res = await fetch("/api/menu", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && Array.isArray(data.items)) {
        setMenuItems(data.items);
      }
    } finally {
      setMenuLoading(false);
    }
  }

  useEffect(() => {
    if (user) {
      fetchInquiries(statusFilter, searchQuery);
      fetchMenu();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    // Browsers can restore this page from the back/forward cache without
    // asking Next.js to render it again. Recheck the cookie-backed session
    // before showing the restored dashboard.
    const refreshSession = async (event: PageTransitionEvent) => {
      if (!event.persisted) return;

      // Hide the restored dashboard while its session is being checked.
      setUser(null);

      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (!res.ok) {
          setUser(null);
          setInquiries([]);
          setKpis({
            total: 0,
            newCount: 0,
            confirmedCount: 0,
            completedCount: 0,
            cancelledCount: 0,
            expectedGuests: 0,
          });
          setMenuItems([]);
          return;
        }

        const data = await res.json();
        setUser(data.user);
      } catch {
        // Keep the restored page usable during a transient network failure.
      }
    };

    window.addEventListener("pageshow", refreshSession);
    return () => window.removeEventListener("pageshow", refreshSession);
  }, []);

  useEffect(() => {
    if (!user) return;
    const timer = setTimeout(() => {
      fetchInquiries(statusFilter, searchQuery);
    }, 200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, searchQuery]);

  async function handleLogin(e: FormEvent, overridePin?: string) {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const payload =
        overridePin !== undefined
          ? { pin: overridePin }
          : loginMode === "pin"
          ? { pin }
          : { email, password };

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Login failed.");
        return;
      }
      setUser(data.user);
      setPin("");
      setPassword("");
    } catch {
      setAuthError("Network error while signing in.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }

  async function handleStatusChange(id: number, newStatus: string) {
    const res = await fetch(`/api/inquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) {
      await fetchInquiries(statusFilter, searchQuery);
    }
  }

  async function handleDeleteInquiry(id: number) {
    const res = await fetch(`/api/inquiries/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await fetchInquiries(statusFilter, searchQuery);
    }
  }

  function buildCustomerReplyUrl(lead: InquiryDTO): string {
    const digits = lead.phone.replace(/\D/g, "");
    const targetNumber =
      digits.length === 10 ? `91${digits}` : digits || configForm.whatsappNumber;
    const dateText = new Date(lead.bookingDate).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata",
    });
    const msg = `Namaste ${lead.customerName}! 🙏 This is ${configForm.cafeName} confirming your ${lead.inquiryType} (Ref: ${lead.referenceCode}) for ${lead.guests} guests on ${dateText}. Looking forward to hosting you! ☕`;
    return `https://wa.me/${targetNumber}?text=${encodeURIComponent(msg)}`;
  }

  async function handleToggleAvailability(item: MenuItemDTO) {
    const res = await fetch(`/api/menu/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAvailable: !item.isAvailable }),
    });
    if (res.ok) {
      await fetchMenu();
    }
  }

  function startEditMenu(item: MenuItemDTO) {
    setEditingMenuId(item.id);
    setMenuForm({
      name: item.name,
      category: item.category,
      price: String(item.price),
      tag: item.tag,
      description: item.description,
      isAvailable: item.isAvailable,
    });
    setMenuMsg(null);
  }

  function resetMenuForm() {
    setEditingMenuId(null);
    setMenuForm({
      name: "",
      category: "drinks",
      price: "",
      tag: "",
      description: "",
      isAvailable: true,
    });
  }

  async function handleMenuSubmit(e: FormEvent) {
    e.preventDefault();
    setMenuMsg(null);
    const payload = {
      name: menuForm.name,
      category: menuForm.category,
      price: Number(menuForm.price),
      tag: menuForm.tag,
      description: menuForm.description,
      isAvailable: menuForm.isAvailable,
    };

    const url = editingMenuId ? `/api/menu/${editingMenuId}` : "/api/menu";
    const method = editingMenuId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setMenuMsg(data.error || "Could not save menu item.");
      return;
    }

    setMenuMsg(
      editingMenuId
        ? "Menu item updated successfully."
        : "New menu item added!"
    );
    resetMenuForm();
    await fetchMenu();
  }

  async function handleDeleteMenu(id: number) {
    const res = await fetch(`/api/menu/${id}`, { method: "DELETE" });
    if (res.ok) {
      if (editingMenuId === id) resetMenuForm();
      await fetchMenu();
    }
  }

  async function handleConfigSubmit(e: FormEvent) {
    e.preventDefault();
    setConfigMsg(null);
    setConfigSaving(true);
    try {
      const res = await fetch("/api/config", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(configForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setConfigMsg(data.error || "Failed to update settings.");
        return;
      }
      setConfigForm(data.config);
      setConfigMsg("Cafe settings saved! Public storefront updated.");
    } finally {
      setConfigSaving(false);
    }
  }

  // ==================== LOGIN SCREEN ====================
  if (!user) {
    return (
      <div className="min-h-screen bg-cream-100 flex flex-col justify-center items-center p-4">
        <div className="w-full max-w-md space-y-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-roast-800 hover:text-terracotta-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to {configForm.cafeName}</span>
          </Link>

          <div className="rounded-3xl bg-white border border-sand-200 shadow-2xl overflow-hidden">
            <div className="bg-espresso-900 text-cream-50 px-6 py-6 text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-terracotta-500 text-white flex items-center justify-center mx-auto font-serif font-bold text-lg">
                <Lock className="w-6 h-6" />
              </div>
              <h1 className="font-serif text-2xl font-bold">
                Staff &amp; Admin Portal
              </h1>
              <p className="text-xs text-sand-200">
                {configForm.cafeName} • {configForm.tagline}
              </p>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              {/* Mode Switcher */}
              <div className="grid grid-cols-2 p-1 rounded-xl bg-sand-100 border border-sand-200 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setLoginMode("pin");
                    setAuthError(null);
                  }}
                  className={`py-2 rounded-lg transition-all ${
                    loginMode === "pin"
                      ? "bg-espresso-900 text-cream-50 shadow-sm"
                      : "text-roast-700 hover:text-espresso-950"
                  }`}
                >
                  Quick Staff PIN
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoginMode("password");
                    setAuthError(null);
                  }}
                  className={`py-2 rounded-lg transition-all ${
                    loginMode === "password"
                      ? "bg-espresso-900 text-cream-50 shadow-sm"
                      : "text-roast-700 hover:text-espresso-950"
                  }`}
                >
                  Email &amp; Password
                </button>
              </div>

              {authError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium"
                >
                  {authError}
                </div>
              )}

              {loginMode === "pin" ? (
                <form onSubmit={(e) => handleLogin(e)} className="space-y-4">
                  <div>
                    <label
                      htmlFor="staffPin"
                      className="block text-xs font-semibold text-espresso-800 mb-1.5 text-center"
                    >
                      Enter Staff PIN
                      {process.env.NODE_ENV !== "production" && (
                        <>
                          {" "}(Demo: <span className="font-mono font-bold">1234</span>)
                        </>
                      )}
                    </label>
                    <input
                      id="staffPin"
                      type="password"
                      inputMode="numeric"
                      maxLength={12}
                      required
                      value={pin}
                      onChange={(e) => setPin(e.target.value)}
                      placeholder="••••"
                      className="w-full text-center tracking-[0.5em] text-2xl font-bold py-3.5 px-4 rounded-2xl bg-cream-50 border border-sand-300 text-espresso-900 focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                    />
                  </div>
                  <div className="space-y-2.5">
                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full py-3 px-5 rounded-xl bg-espresso-900 hover:bg-roast-800 disabled:opacity-60 text-cream-50 font-semibold text-sm transition-colors"
                    >
                      {authLoading ? "Verifying..." : "Unlock Dashboard"}
                    </button>
                    {process.env.NODE_ENV !== "production" && (
                      <button
                        type="button"
                        disabled={authLoading}
                        onClick={(e) => handleLogin(e, "1234")}
                        className="w-full py-2.5 px-4 rounded-xl bg-terracotta-100 hover:bg-terracotta-500 text-terracotta-700 hover:text-white font-semibold text-xs transition-colors"
                      >
                        One-Click Demo Login (PIN: 1234)
                      </button>
                    )}
                  </div>
                </form>
              ) : (
                <form onSubmit={(e) => handleLogin(e)} className="space-y-4">
                  <div>
                    <label
                      htmlFor="adminEmail"
                      className="block text-xs font-semibold text-espresso-800 mb-1.5"
                    >
                      Admin Email
                    </label>
                    <input
                      id="adminEmail"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-cream-50 border border-sand-300 text-espresso-900 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="adminPassword"
                      className="block text-xs font-semibold text-espresso-800 mb-1.5"
                    >
                      Password
                      {process.env.NODE_ENV !== "production" && (
                        <> (Demo: <code className="font-mono">admin123</code>)</>
                      )}
                    </label>
                    <input
                      id="adminPassword"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-4 py-2.5 rounded-xl bg-cream-50 border border-sand-300 text-espresso-900 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-3 px-5 rounded-xl bg-espresso-900 hover:bg-roast-800 disabled:opacity-60 text-cream-50 font-semibold text-sm transition-colors"
                  >
                    {authLoading ? "Signing In..." : "Sign In"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== AUTHENTICATED ADMIN DASHBOARD ====================
  return (
    <div className="min-h-screen bg-cream-100 text-espresso-900">
      {/* Admin Top Header */}
      <header className="bg-espresso-900 text-cream-50 border-b border-espresso-800 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-terracotta-500 text-white flex items-center justify-center font-serif font-bold text-sm">
              R&amp;C
            </div>
            <div>
              <h1 className="font-serif text-base sm:text-lg font-bold leading-none">
                {configForm.cafeName} — Staff Portal
              </h1>
              <p className="text-[11px] text-sand-200 mt-1">
                Signed in as {user.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-espresso-800 hover:bg-espresso-700 text-cream-100 text-xs font-semibold transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">View Storefront</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-terracotta-600 hover:bg-terracotta-700 text-white text-xs font-semibold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* KPI Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-sand-200 shadow-sm">
            <p className="text-xs font-semibold text-roast-700">
              Total Inquiries
            </p>
            <p className="font-serif text-3xl font-bold text-espresso-950 mt-1">
              {kpis.total}
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 shadow-sm">
            <p className="text-xs font-semibold text-amber-800">
              New / Pending
            </p>
            <p className="font-serif text-3xl font-bold text-amber-950 mt-1">
              {kpis.newCount}
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-cardamom-50 border border-cardamom-100 shadow-sm">
            <p className="text-xs font-semibold text-cardamom-700">
              Confirmed
            </p>
            <p className="font-serif text-3xl font-bold text-cardamom-700 mt-1">
              {kpis.confirmedCount}
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-sand-200/70 border border-sand-300 shadow-sm">
            <p className="text-xs font-semibold text-espresso-800 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              <span>Total Expected Guests</span>
            </p>
            <p className="font-serif text-3xl font-bold text-espresso-950 mt-1">
              {kpis.expectedGuests}
            </p>
          </div>
        </section>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-sand-200 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab("leads")}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              activeTab === "leads"
                ? "bg-espresso-900 text-cream-50 shadow-sm"
                : "bg-white text-roast-800 border border-sand-200 hover:bg-sand-100"
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Inquiries &amp; Bookings</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("menu")}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              activeTab === "menu"
                ? "bg-espresso-900 text-cream-50 shadow-sm"
                : "bg-white text-roast-800 border border-sand-200 hover:bg-sand-100"
            }`}
          >
            <Coffee className="w-4 h-4" />
            <span>Menu Manager ({menuItems.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("settings")}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              activeTab === "settings"
                ? "bg-espresso-900 text-cream-50 shadow-sm"
                : "bg-white text-roast-800 border border-sand-200 hover:bg-sand-100"
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Cafe &amp; Map Settings</span>
          </button>
        </div>

        {/* TAB 1: LEADS */}
        {activeTab === "leads" && (
          <section className="space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-sand-200 shadow-sm">
              <div className="flex flex-wrap items-center gap-1.5">
                {["All", "New", "Confirmed", "Completed", "Cancelled"].map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                        statusFilter === st
                          ? "bg-espresso-900 text-cream-50"
                          : "bg-cream-100 text-roast-800 hover:bg-sand-200"
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-4 h-4 text-roast-600 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name, phone, ref..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-cream-50 border border-sand-300 text-xs text-espresso-900 focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                  />
                </div>

                <a
                  href="/api/inquiries/export"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cardamom-600 hover:bg-cardamom-700 text-white text-xs font-semibold transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </a>
              </div>
            </div>

            {leadsLoading ? (
              <div className="p-8 text-center text-sm text-roast-700 bg-white rounded-2xl border border-sand-200">
                Loading inquiries...
              </div>
            ) : inquiries.length === 0 ? (
              <div className="p-10 text-center bg-white rounded-2xl border border-sand-200">
                <p className="font-serif text-lg font-bold text-espresso-900">
                  No matching inquiries found
                </p>
                <p className="text-xs text-roast-700 mt-1">
                  Try clearing your search filter or submit a new booking on the
                  storefront.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {inquiries.map((lead) => (
                  <div
                    key={lead.id}
                    className="p-5 rounded-2xl bg-white border border-sand-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-mono font-bold text-espresso-700 bg-sand-100 px-2 py-0.5 rounded border border-sand-200">
                          {lead.referenceCode}
                        </span>
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                            STATUS_BADGE[lead.status] ||
                            "bg-sand-100 text-espresso-800"
                          }`}
                        >
                          {lead.status}
                        </span>
                        <span className="text-xs font-semibold text-terracotta-700 bg-terracotta-100 px-2.5 py-0.5 rounded-full">
                          {lead.inquiryType}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                        <h3 className="font-bold text-base text-espresso-950">
                          {lead.customerName}
                        </h3>
                        <span className="text-xs text-roast-800 font-medium">
                          📞 {lead.phone}
                        </span>
                        {lead.email && (
                          <span className="text-xs text-roast-700">
                            ✉️ {lead.email}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-espresso-800 pt-0.5">
                        <span>
                          📅{" "}
                          {new Date(lead.bookingDate).toLocaleString("en-IN", {
                            dateStyle: "medium",
                            timeStyle: "short",
                            timeZone: "Asia/Kolkata",
                          })}
                        </span>
                        <span>👥 {lead.guests} Guests</span>
                      </div>

                      {lead.notes && (
                        <p className="text-xs text-roast-700 bg-cream-50 p-2.5 rounded-xl border border-sand-200 mt-2">
                          <strong className="text-espresso-900">Notes:</strong>{" "}
                          {lead.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap lg:flex-col items-stretch sm:items-center lg:items-end justify-end gap-2 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-sand-100">
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor={`status-${lead.id}`}
                          className="text-[11px] font-semibold text-roast-700"
                        >
                          Status:
                        </label>
                        <select
                          id={`status-${lead.id}`}
                          value={lead.status}
                          onChange={(e) =>
                            handleStatusChange(lead.id, e.target.value)
                          }
                          className="px-3 py-1.5 rounded-xl bg-cream-50 border border-sand-300 text-xs font-semibold text-espresso-900 focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                        >
                          <option value="New">New</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={buildCustomerReplyUrl(lead)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cardamom-50 hover:bg-cardamom-600 text-cardamom-700 hover:text-white border border-cardamom-100 text-xs font-semibold transition-colors"
                        >
                          <WhatsAppIcon className="w-3.5 h-3.5" />
                          <span>WhatsApp Reply</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDeleteInquiry(lead.id)}
                          aria-label={`Delete inquiry ${lead.referenceCode}`}
                          title="Delete Entry"
                          className="p-1.5 rounded-xl bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: MENU MANAGER */}
        {activeTab === "menu" && (
          <section className="grid lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleMenuSubmit}
              className="lg:col-span-4 bg-white rounded-2xl p-5 border border-sand-200 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between border-b border-sand-200 pb-3">
                <h2 className="font-serif text-lg font-bold text-espresso-900 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-terracotta-600" />
                  <span>
                    {editingMenuId ? "Edit Menu Item" : "Add Menu Item"}
                  </span>
                </h2>
                {editingMenuId && (
                  <button
                    type="button"
                    onClick={resetMenuForm}
                    className="text-xs font-semibold text-terracotta-600 hover:underline"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              {menuMsg && (
                <div className="p-3 rounded-xl bg-cardamom-50 border border-cardamom-100 text-cardamom-700 text-xs font-semibold">
                  {menuMsg}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-espresso-800 mb-1">
                  Item Name *
                </label>
                <input
                  type="text"
                  required
                  value={menuForm.name}
                  onChange={(e) =>
                    setMenuForm({ ...menuForm, name: e.target.value })
                  }
                  placeholder="e.g., Cardamom Almond Biscotti"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-sand-300 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-espresso-800 mb-1">
                    Category *
                  </label>
                  <select
                    value={menuForm.category}
                    onChange={(e) =>
                      setMenuForm({ ...menuForm, category: e.target.value })
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-cream-50 border border-sand-300 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                  >
                    <option value="drinks">Chai &amp; Filter Kaapi</option>
                    <option value="snacks">Snacks &amp; Chaats</option>
                    <option value="bakery">Bakery &amp; Sweets</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-espresso-800 mb-1">
                    Price (₹ INR) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10000}
                    required
                    value={menuForm.price}
                    onChange={(e) =>
                      setMenuForm({ ...menuForm, price: e.target.value })
                    }
                    placeholder="75"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-sand-300 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-espresso-800 mb-1">
                  Badge Tag *
                </label>
                <input
                  type="text"
                  required
                  value={menuForm.tag}
                  onChange={(e) =>
                    setMenuForm({ ...menuForm, tag: e.target.value })
                  }
                  placeholder="e.g., Freshly Baked"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-sand-300 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-espresso-800 mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={menuForm.description}
                  onChange={(e) =>
                    setMenuForm({ ...menuForm, description: e.target.value })
                  }
                  placeholder="Short appetizing description..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-sand-300 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-espresso-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={menuForm.isAvailable}
                  onChange={(e) =>
                    setMenuForm({ ...menuForm, isAvailable: e.target.checked })
                  }
                  className="rounded border-sand-300 text-terracotta-600 focus:ring-terracotta-500"
                />
                <span>Available on Public Menu</span>
              </label>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white font-semibold text-sm transition-colors"
              >
                {editingMenuId ? "Save Item Changes" : "Add to Menu"}
              </button>
            </form>

            <div className="lg:col-span-8 space-y-3">
              {menuLoading ? (
                <div className="p-8 text-center bg-white rounded-2xl border border-sand-200 text-sm text-roast-700">
                  Loading menu...
                </div>
              ) : (
                menuItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl bg-white border border-sand-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sand-100 text-espresso-800">
                          {CATEGORY_LABELS[item.category] || item.category}
                        </span>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-terracotta-100 text-terracotta-700">
                          {item.tag}
                        </span>
                        <span className="font-serif font-bold text-espresso-950">
                          {formatINR(item.price)}
                        </span>
                      </div>
                      <h3 className="font-bold text-sm text-espresso-950">
                        {item.name}
                      </h3>
                      <p className="text-xs text-roast-700">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleAvailability(item)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                          item.isAvailable
                            ? "bg-cardamom-50 text-cardamom-700 border-cardamom-200 hover:bg-cardamom-100"
                            : "bg-red-50 text-red-700 border-red-200 hover:bg-red-100"
                        }`}
                      >
                        {item.isAvailable ? "Available" : "Out of Stock"}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditMenu(item)}
                        aria-label={`Edit ${item.name}`}
                        className="p-2 rounded-xl bg-sand-100 hover:bg-sand-200 text-espresso-900 transition-colors"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMenu(item.id)}
                        aria-label={`Delete ${item.name}`}
                        className="p-2 rounded-xl bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* TAB 3: CAFE SETTINGS */}
        {activeTab === "settings" && (
          <section className="max-w-2xl">
            <form
              onSubmit={handleConfigSubmit}
              className="bg-white rounded-2xl p-6 border border-sand-200 shadow-sm space-y-4"
            >
              <div className="border-b border-sand-200 pb-3">
                <h2 className="font-serif text-xl font-bold text-espresso-900">
                  Cafe Contact &amp; Map Settings
                </h2>
                <p className="text-xs text-roast-700 mt-0.5">
                  Update WhatsApp number, operating hours, street address, or
                  Google Maps embed URL without touching code.
                </p>
              </div>

              {configMsg && (
                <div className="p-3 rounded-xl bg-cardamom-50 border border-cardamom-100 text-cardamom-700 text-xs font-semibold">
                  {configMsg}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-espresso-800 mb-1">
                    Cafe Name
                  </label>
                  <input
                    type="text"
                    required
                    value={configForm.cafeName}
                    onChange={(e) =>
                      setConfigForm({ ...configForm, cafeName: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-sand-300 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-espresso-800 mb-1">
                    Tagline
                  </label>
                  <input
                    type="text"
                    required
                    value={configForm.tagline}
                    onChange={(e) =>
                      setConfigForm({ ...configForm, tagline: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-sand-300 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-espresso-800 mb-1">
                    WhatsApp Number (Country code + digits, e.g. 919876543210)
                  </label>
                  <input
                    type="text"
                    required
                    value={configForm.whatsappNumber}
                    onChange={(e) =>
                      setConfigForm({
                        ...configForm,
                        whatsappNumber: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-sand-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-espresso-800 mb-1">
                    Opening Hours
                  </label>
                  <input
                    type="text"
                    required
                    value={configForm.hours}
                    onChange={(e) =>
                      setConfigForm({ ...configForm, hours: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-sand-300 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-espresso-800 mb-1">
                  Street Address
                </label>
                <textarea
                  rows={2}
                  required
                  value={configForm.address}
                  onChange={(e) =>
                    setConfigForm({ ...configForm, address: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-sand-300 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-espresso-800 mb-1">
                  Google Maps Embed URL (https://...)
                </label>
                <textarea
                  rows={3}
                  required
                  value={configForm.mapEmbedUrl}
                  onChange={(e) =>
                    setConfigForm({
                      ...configForm,
                      mapEmbedUrl: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-sand-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                />
              </div>

              <button
                type="submit"
                disabled={configSaving}
                className="px-6 py-3 rounded-xl bg-espresso-900 hover:bg-terracotta-600 disabled:opacity-60 text-cream-50 font-semibold text-sm transition-colors"
              >
                {configSaving ? "Saving..." : "Save Cafe Settings"}
              </button>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
