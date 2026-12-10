import { TablePageSkeleton } from "@/components/Skeletons";

export default function AccountLoading() {
  return (
    <main className="flex-1 bg-slate-50 py-10 px-4 sm:px-6">
      <TablePageSkeleton />
    </main>
  );
}
