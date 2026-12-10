"use client";

import React, { useEffect, useMemo, useState } from "react";

interface CookieConsentRow {
  id: string;
  visitorId: string;
  userId: string | null;
  userEmail: string | null;
  userName: string | null;
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
  choice: string;
  locale: string;
  pageUrl: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  updatedAt: string;
}

export default function AdminCookieConsentsPage() {
  const [consents, setConsents] = useState<CookieConsentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [choiceFilter, setChoiceFilter] = useState<
    "all" | "accept_all" | "essential_only" | "custom"
  >("all");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/cookie-consents", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { consents: [] }))
      .then((data) => {
        if (active && Array.isArray(data.consents)) {
          setConsents(data.consents);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleDelete = async (id: string) => {
    const res = await fetch("/api/admin/cookie-consents", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setConsents((prev) => prev.filter((c) => c.id !== id));
    }
  };

  const filteredConsents = useMemo(() => {
    return consents.filter((c) => {
      if (choiceFilter !== "all" && c.choice !== choiceFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          (c.userName || "").toLowerCase().includes(q) ||
          (c.userEmail || "").toLowerCase().includes(q) ||
          c.visitorId.toLowerCase().includes(q) ||
          (c.ipAddress || "").toLowerCase().includes(q) ||
          (c.pageUrl || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [consents, choiceFilter, search]);

  const acceptAllCount = consents.filter((c) => c.choice === "accept_all").length;
  const essentialCount = consents.filter((c) => c.choice === "essential_only").length;
  const analyticsOptInCount = consents.filter((c) => c.analytics).length;

  return (
    <div className="max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Cookie Consents &amp; Visitor Logs ({consents.length})
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          GDPR / AVG consent records stored in PostgreSQL with visitor ID, user account (if signed in), IP address, and category choices.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-bold uppercase text-slate-400">
            Total Records
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {consents.length}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-bold uppercase text-slate-400">
            Accepted All
          </div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">
            {acceptAllCount}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-bold uppercase text-slate-400">
            Essential Only
          </div>
          <div className="text-2xl font-extrabold text-slate-700 mt-1">
            {essentialCount}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-bold uppercase text-slate-400">
            Analytics Opt-in
          </div>
          <div className="text-2xl font-extrabold text-[#0066FF] mt-1">
            {analyticsOptInCount}
          </div>
        </div>
      </div>

      {/* Filter & Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <input
            type="search"
            placeholder="Search user, email, visitor ID, IP, or page..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-80 h-10 rounded-xl border border-slate-300 px-3 text-sm"
          />

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "all", label: "All" },
                { id: "accept_all", label: "Accept All" },
                { id: "essential_only", label: "Essential Only" },
                { id: "custom", label: "Custom" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setChoiceFilter(opt.id)}
                className={`h-9 px-3.5 rounded-xl text-xs font-bold cursor-pointer ${
                  choiceFilter === opt.id
                    ? "bg-[#0066FF] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading cookie consent records...
          </div>
        ) : filteredConsents.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No cookie consent records yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-3.5 px-4">User / Visitor</th>
                  <th className="py-3.5 px-4">Choice</th>
                  <th className="py-3.5 px-4">Categories</th>
                  <th className="py-3.5 px-4">Locale &amp; Page</th>
                  <th className="py-3.5 px-4">IP &amp; Browser</th>
                  <th className="py-3.5 px-4">Updated</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredConsents.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      {c.userEmail ? (
                        <>
                          <div className="font-bold text-slate-900">
                            {c.userName || "Registered User"}
                          </div>
                          <div className="text-xs text-[#0066FF] font-medium">
                            {c.userEmail}
                          </div>
                        </>
                      ) : (
                        <div className="font-semibold text-slate-700">
                          Guest Visitor
                        </div>
                      )}
                      <div className="font-mono text-[11px] text-slate-400 truncate max-w-[180px]">
                        {c.visitorId}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                          c.choice === "accept_all"
                            ? "bg-emerald-50 text-emerald-700"
                            : c.choice === "custom"
                              ? "bg-blue-50 text-[#0066FF]"
                              : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {c.choice.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1 text-[11px] font-bold">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          Necessary
                        </span>
                        {c.analytics && (
                          <span className="px-2 py-0.5 rounded bg-blue-50 text-[#0066FF]">
                            Analytics
                          </span>
                        )}
                        {c.marketing && (
                          <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800">
                            Marketing
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      <div className="font-bold uppercase">{c.locale}</div>
                      <div className="text-slate-400 truncate max-w-[140px]">
                        {c.pageUrl || "/"}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      <div className="font-mono">{c.ipAddress || "—"}</div>
                      <div
                        className="text-[11px] text-slate-400 truncate max-w-[180px]"
                        title={c.userAgent || ""}
                      >
                        {c.userAgent || "—"}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap">
                      {new Date(c.updatedAt).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(c.id)}
                        className="px-2.5 py-1 rounded-lg border border-red-200 hover:bg-red-50 text-xs font-semibold text-red-600 cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
