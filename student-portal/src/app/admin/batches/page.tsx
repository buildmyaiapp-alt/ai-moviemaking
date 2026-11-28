import Link from "next/link";
import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import NewBatchForm from "./new-batch-form";

export default async function BatchesPage() {
  await requireAdmin();

  const [batches, trainers] = await Promise.all([
    prisma.batch.findMany({
      include: { trainer: true, students: true },
      orderBy: { startDate: "desc" },
    }),
    prisma.admin.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <main className="px-4 py-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-yellow-400">Batches</h1>
        <NewBatchForm trainers={trainers} />
      </div>

      <div className="grid gap-3">
        {batches.map((b) => (
          <Link
            key={b.id}
            href={`/admin/batches/${b.id}`}
            className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-lg p-4 flex items-center justify-between hover:bg-neutral-800"
          >
            <div>
              <p className="font-medium">{b.name}</p>
              <p className="text-sm text-neutral-400">
                {b.classDays} · {b.classTime} · Trainer: {b.trainer?.name ?? "Unassigned"}
              </p>
            </div>
            <span className="text-sm text-neutral-400">{b.students.length} students</span>
          </Link>
        ))}
        {batches.length === 0 && (
          <p className="text-sm text-neutral-400">No batches yet.</p>
        )}
      </div>
    </main>
  );
}
