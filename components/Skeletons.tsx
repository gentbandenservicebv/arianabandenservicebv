import React from "react";

export function HomePageSkeleton() {
  return (
    <div className="flex-1 bg-slate-50 animate-pulse">
      {/* Dark Hero + TireFinder */}
      <div className="bg-[#0B1220] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="max-w-2xl space-y-4">
            <div className="h-5 w-48 rounded-full bg-slate-800" />
            <div className="h-11 w-full rounded-xl bg-slate-800" />
            <div className="h-4 w-5/6 rounded-lg bg-slate-800/80" />
          </div>
          <div className="bg-white rounded-2xl p-6 space-y-4">
            <div className="flex justify-between items-center">
              <div className="h-6 w-48 rounded bg-slate-200" />
              <div className="h-8 w-32 rounded-lg bg-slate-900/15" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-11 rounded-xl bg-slate-100" />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Category Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-slate-200 p-4 h-20"
          />
        ))}
      </div>

      {/* Top Brands Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 h-16" />
      </div>

      {/* Featured Tires Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="h-8 w-72 rounded-xl bg-slate-200" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
            >
              <div className="h-48 rounded-xl bg-slate-100" />
              <div className="h-4 w-24 rounded bg-slate-200" />
              <div className="h-5 w-44 rounded bg-slate-200" />
              <div className="flex justify-between items-center pt-2">
                <div className="h-7 w-20 rounded bg-slate-200" />
                <div className="h-10 w-28 rounded-xl bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CatalogPageSkeleton() {
  return (
    <div className="bg-slate-50 flex-1 animate-pulse">
      <div className="bg-[#0B1220] py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="space-y-2">
            <div className="h-9 w-80 max-w-full rounded-xl bg-slate-800" />
            <div className="h-4 w-96 max-w-full rounded-lg bg-slate-800/80" />
          </div>
          <div className="bg-white rounded-2xl p-6 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-11 rounded-xl bg-slate-100" />
              ))}
            </div>
            <div className="flex gap-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-7 w-24 rounded-full bg-slate-100" />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col lg:flex-row gap-6">
        <aside className="hidden lg:block w-72 shrink-0 bg-white rounded-2xl border border-slate-200 p-5 space-y-5 h-[520px]">
          <div className="h-5 w-32 rounded bg-slate-200" />
          <div className="h-10 w-full rounded-xl bg-slate-100" />
          <div className="h-28 w-full rounded-xl bg-slate-100" />
          <div className="h-28 w-full rounded-xl bg-slate-100" />
        </aside>

        <div className="flex-1 space-y-5">
          <div className="flex justify-between items-center bg-white rounded-2xl border border-slate-200 p-4">
            <div className="h-5 w-36 rounded bg-slate-200" />
            <div className="h-9 w-44 rounded-xl bg-slate-100" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
              >
                <div className="h-44 rounded-xl bg-slate-100" />
                <div className="h-4 w-24 rounded bg-slate-200" />
                <div className="h-5 w-44 rounded bg-slate-200" />
                <div className="h-4 w-32 rounded bg-slate-100" />
                <div className="flex justify-between items-center pt-2">
                  <div className="h-7 w-20 rounded bg-slate-200" />
                  <div className="h-10 w-28 rounded-xl bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function TireDetailSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10 animate-pulse">
      <div className="h-4 w-72 rounded bg-slate-200" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <div className="aspect-square rounded-3xl bg-white border border-slate-200 p-6">
            <div className="w-full h-full rounded-2xl bg-slate-100" />
          </div>
          <div className="flex gap-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="w-16 h-16 rounded-xl bg-slate-200" />
            ))}
          </div>
          <div className="p-4 rounded-2xl bg-slate-100 grid grid-cols-3 gap-3">
            <div className="h-14 rounded-xl bg-white" />
            <div className="h-14 rounded-xl bg-white" />
            <div className="h-14 rounded-xl bg-white" />
          </div>
        </div>
        <div className="lg:col-span-7 space-y-5">
          <div className="flex gap-2">
            <div className="h-6 w-24 rounded-full bg-slate-200" />
            <div className="h-6 w-28 rounded-full bg-slate-200" />
          </div>
          <div className="h-10 w-3/4 rounded-xl bg-slate-200" />
          <div className="h-5 w-1/2 rounded bg-slate-100" />
          <div className="h-28 rounded-2xl bg-white border border-slate-200" />
          <div className="flex gap-3">
            <div className="h-12 w-28 rounded-xl bg-slate-200" />
            <div className="h-12 flex-1 rounded-xl bg-slate-200" />
            <div className="h-12 w-40 rounded-xl bg-slate-200" />
          </div>
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="h-5 rounded bg-slate-200" />
            <div className="h-5 rounded bg-slate-200" />
            <div className="h-5 rounded bg-slate-200" />
          </div>
        </div>
      </div>

      {/* Tabs Skeleton */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
        <div className="flex gap-4 border-b border-slate-100 pb-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-8 w-28 rounded-lg bg-slate-100" />
          ))}
        </div>
        <div className="h-32 rounded-2xl bg-slate-50" />
      </div>
    </div>
  );
}

export function BrandsPageSkeleton() {
  return (
    <div className="flex-1 bg-slate-50 animate-pulse">
      <div className="bg-white border-b border-slate-200 py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
          <div className="h-4 w-40 rounded bg-slate-200" />
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <div className="space-y-2">
              <div className="h-9 w-72 rounded-xl bg-slate-200" />
              <div className="h-4 w-96 max-w-full rounded bg-slate-100" />
            </div>
            <div className="h-11 w-64 rounded-xl bg-slate-100" />
          </div>
          <div className="flex gap-2 pt-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-9 w-28 rounded-xl bg-slate-100" />
            ))}
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
          >
            <div className="h-24 rounded-xl bg-slate-100" />
            <div className="flex justify-between">
              <div className="h-5 w-28 rounded bg-slate-200" />
              <div className="h-5 w-16 rounded-full bg-slate-100" />
            </div>
            <div className="h-4 w-full rounded bg-slate-100" />
            <div className="h-4 w-24 rounded bg-slate-100 pt-2" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ServicesPageSkeleton() {
  return (
    <div className="flex-1 bg-slate-50 animate-pulse">
      <div className="bg-[#0B1220] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
          <div className="h-4 w-40 rounded bg-slate-800" />
          <div className="h-10 w-80 max-w-full rounded-xl bg-slate-800" />
          <div className="h-4 w-96 max-w-full rounded bg-slate-800/80" />
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 p-8 h-52" />
          ))}
        </div>
        <div className="bg-white rounded-3xl border border-slate-200 p-8 space-y-4">
          <div className="h-7 w-72 rounded bg-slate-200" />
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="h-24 rounded-2xl bg-slate-100" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ContactPageSkeleton() {
  return (
    <div className="flex-1 bg-slate-50 animate-pulse">
      <div className="bg-[#0B1220] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-3">
          <div className="h-4 w-32 rounded bg-slate-800" />
          <div className="h-9 w-72 rounded-xl bg-slate-800" />
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-8 h-[420px]" />
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-8 h-80" />
      </div>
    </div>
  );
}

export function CheckoutPageSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 animate-pulse">
      <div className="h-8 w-56 rounded-xl bg-slate-200 mb-6" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 h-[460px]">
          <div className="h-6 w-48 rounded bg-slate-200" />
          <div className="grid grid-cols-2 gap-3">
            <div className="h-11 rounded-xl bg-slate-100" />
            <div className="h-11 rounded-xl bg-slate-100" />
          </div>
          <div className="h-11 rounded-xl bg-slate-100" />
          <div className="h-11 rounded-xl bg-slate-100" />
        </div>
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 h-80">
          <div className="h-6 w-40 rounded bg-slate-200" />
          <div className="h-20 rounded-xl bg-slate-100" />
          <div className="h-11 rounded-xl bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

export function BookingPageSkeleton() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6 animate-pulse">
      <div className="h-4 w-48 rounded bg-slate-200" />
      <div className="h-9 w-80 rounded-xl bg-slate-200" />
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-10 rounded-xl bg-slate-100" />
          ))}
        </div>
        <div className="h-48 rounded-2xl bg-slate-100" />
        <div className="h-12 w-44 rounded-xl bg-slate-200 ml-auto" />
      </div>
    </div>
  );
}

export function CardPageSkeleton() {
  return (
    <div className="max-w-md mx-auto my-14 px-4 animate-pulse">
      <div className="bg-white rounded-2xl border border-slate-200 p-8 space-y-4">
        <div className="h-4 w-32 rounded bg-slate-200" />
        <div className="h-7 w-56 rounded-xl bg-slate-200" />
        <div className="h-11 w-full rounded-xl bg-slate-100" />
        <div className="h-11 w-full rounded-xl bg-slate-100" />
        <div className="h-11 w-full rounded-xl bg-slate-200 mt-2" />
      </div>
    </div>
  );
}

export function TablePageSkeleton() {
  return (
    <div className="max-w-7xl mx-auto space-y-5 animate-pulse p-4 sm:p-0">
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <div className="h-7 w-56 rounded-xl bg-slate-200" />
          <div className="h-4 w-80 max-w-full rounded bg-slate-100" />
        </div>
        <div className="h-10 w-32 rounded-xl bg-slate-200" />
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="h-12 rounded-xl bg-slate-100" />
        ))}
      </div>
    </div>
  );
}
