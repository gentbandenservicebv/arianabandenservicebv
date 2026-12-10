import { Suspense } from "react";
import { ManageAppointmentClient } from "@/components/ManageAppointmentClient";

async function ManageAppointmentContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ManageAppointmentClient id={id} />;
}

export default function ManageAppointmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="flex-1 bg-slate-50">
      <Suspense
        fallback={
          <div className="max-w-3xl mx-auto py-16 px-4 text-center text-sm text-slate-500">
            Loading appointment...
          </div>
        }
      >
        <ManageAppointmentContent params={params} />
      </Suspense>
    </main>
  );
}
