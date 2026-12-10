import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { TIRES_CATALOG, formatTireSize } from "@/lib/tires";
import { getTireById } from "@/lib/get-tire";
import { AppointmentWizard } from "@/components/AppointmentWizard";

export function generateStaticParams() {
  return TIRES_CATALOG.map((tire) => ({ id: tire.id }));
}

async function BookAppointmentContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const tire = await getTireById(id);

  if (!tire) {
    notFound();
  }

  return (
    <main className="flex-1 bg-slate-50 py-8 sm:py-12 px-4 sm:px-6 space-y-6">
      <div className="max-w-4xl mx-auto space-y-2">
        <nav className="flex items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-[#0066FF]">
            Home
          </Link>
          <span>/</span>
          <Link href={`/tires/${tire.id}`} className="hover:text-[#0066FF]">
            {tire.brand} {tire.model}
          </Link>
          <span>/</span>
          <span className="text-slate-900 font-semibold">Book Appointment</span>
        </nav>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Book Workshop Appointment — {tire.brand} {tire.model} ({formatTireSize(tire)})
        </h1>
      </div>

      <AppointmentWizard tire={tire} />
    </main>
  );
}

export default function BookAppointmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-sm text-slate-500">
          Loading booking wizard...
        </div>
      }
    >
      <BookAppointmentContent params={params} />
    </Suspense>
  );
}
