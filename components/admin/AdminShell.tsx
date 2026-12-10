"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signIn } from "@/lib/auth-client";
import { useShop } from "@/components/ShopProvider";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/appointments", label: "Appointments" },
  { href: "/admin/inventory", label: "Inventory (New & Used)" },
  { href: "/admin/brands", label: "Brands & Logos" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/users", label: "Registered Users" },
  { href: "/admin/cookies", label: "Cookie Consents" },
  { href: "/admin/settings", label: "Website Settings" },
] as const;

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { currentUser, sessionPending, logoutUser } = useShop();

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const isAdmin = currentUser?.role === "admin";

  if (sessionPending) {
    return (
      <main className="flex-1 bg-slate-50 py-16 px-4 text-center text-sm text-slate-500">
        Checking admin session...
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="flex-1 bg-slate-50 py-14 px-4 sm:px-6 flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#0066FF]">
              ARIANA BANDENSERVICE • ADMIN
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
              Admin Dashboard Sign In
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Authenticated by Better Auth. Sign in with an administrator account.
            </p>
          </div>

          {loginError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
              {loginError}
            </div>
          )}

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setLoginError("");
              setLoginLoading(true);
              const { data, error } = await signIn.email({
                email: loginEmail.trim().toLowerCase(),
                password: loginPassword,
              });
              setLoginLoading(false);
              if (error) {
                setLoginError(error.message || "Sign in failed.");
              } else if ((data?.user as { role?: string } | undefined)?.role !== "admin") {
                setLoginError("This account does not have admin privileges.");
              }
            }}
            className="space-y-3"
          >
            <input
              required
              type="email"
              placeholder="admin@arianabandenservice.example"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
            />
            <input
              required
              type="password"
              placeholder="Password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loginLoading}
              className="w-full h-11 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-60 text-white font-bold text-sm cursor-pointer"
            >
              {loginLoading ? "Signing in..." : "Sign In to Admin"}
            </button>
          </form>

          <button
            type="button"
            disabled={loginLoading}
            onClick={async () => {
              setLoginError("");
              setLoginLoading(true);
              const { error } = await signIn.email({
                email: "admin@arianabandenservice.example",
                password: "admin1234",
              });
              setLoginLoading(false);
              if (error) setLoginError(error.message || "Demo admin login failed.");
            }}
            className="w-full h-10 rounded-xl border border-blue-200 bg-blue-50 text-xs font-bold text-[#0066FF] hover:bg-blue-100 cursor-pointer"
          >
            1-Click Demo Admin Login
          </button>
        </div>
      </main>
    );
  }

  return (
    <div className="flex-1 bg-slate-50 flex flex-col lg:flex-row">
      {/* Persistent Admin Sidebar */}
      <aside className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 shrink-0 flex flex-col justify-between">
        <div className="p-4 sm:p-5 space-y-5">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#0066FF]">
              WORKSHOP ADMIN
            </div>
            <div className="text-base font-extrabold text-slate-900 mt-0.5 truncate">
              {currentUser?.name}
            </div>
            <div className="text-xs text-slate-500 truncate">{currentUser?.email}</div>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {ADMIN_NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
                    active
                      ? "bg-[#0066FF] text-white shadow-xs"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:flex flex-col gap-2 p-5 border-t border-slate-100">
          <Link
            href="/tires"
            className="h-9 px-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 inline-flex items-center justify-center"
          >
            View Live Webshop
          </Link>
          <button
            type="button"
            onClick={logoutUser}
            className="h-9 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-5 sm:p-8">{children}</main>
    </div>
  );
}
