"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "@/lib/auth-client";
import { useShop } from "@/components/ShopProvider";

export default function LoginPage() {
  const { locale } = useShop();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data, error: signInError } = await signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      if (signInError) {
        setError(signInError.message || "Invalid email or password.");
        return;
      }

      const role = (data?.user as { role?: string } | undefined)?.role;
      router.push(role === "admin" ? "/admin" : "/account");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the authentication server."
      );
    } finally {
      setLoading(false);
    }
  };

  const quickAdminLogin = async () => {
    setError("");
    setLoading(true);
    const { error: signInError } = await signIn.email({
      email: "admin@arianabandenservice.example",
      password: "admin1234",
    });
    setLoading(false);
    if (signInError) {
      setError(signInError.message || "Admin sign in failed.");
      return;
    }
    router.push("/admin");
    router.refresh();
  };

  return (
    <main className="flex-1 bg-slate-50 py-12 px-4 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#0066FF]">
            ARIANA BANDENSERVICE
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
            {locale === "en" ? "Sign In" : "Inloggen"}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {locale === "en"
              ? "Sign in with Better Auth to view orders or manage the store."
              : "Log in om uw bestellingen te bekijken of de webshop te beheren."}
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {locale === "en" ? "Email Address" : "E-mailadres"}
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {locale === "en" ? "Password" : "Wachtwoord"}
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-60 text-white font-bold text-sm transition-colors cursor-pointer"
          >
            {loading
              ? locale === "en"
                ? "Signing in..."
                : "Inloggen..."
              : locale === "en"
                ? "Sign In"
                : "Inloggen"}
          </button>
        </form>

        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {locale === "en" ? "Demo Admin Access" : "Demo Admin Toegang"}
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={quickAdminLogin}
            className="w-full h-9 rounded-lg border border-blue-200 bg-blue-50 text-xs font-semibold text-[#0066FF] hover:bg-blue-100 cursor-pointer"
          >
            Sign in as Demo Admin (admin@arianabandenservice.example)
          </button>
        </div>

        <div className="pt-2 border-t border-slate-100 text-center text-xs text-slate-600">
          {locale === "en" ? "New to Ariana Bandenservice?" : "Nog geen account?"}{" "}
          <Link href="/register" className="font-bold text-[#0066FF] hover:underline">
            {locale === "en" ? "Register here" : "Registreer hier"}
          </Link>
        </div>
      </div>
    </main>
  );
}
