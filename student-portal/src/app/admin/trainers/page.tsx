import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import AddTrainerForm from "./add-trainer-form";

export default async function TrainersPage() {
  await requireAdmin();

  const trainers = await prisma.admin.findMany({
    include: { trainerOfBatches: true },
    orderBy: { createdAt: "asc" },
  });

  return (
    <main className="px-4 py-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-yellow-400">Trainers</h1>
        <AddTrainerForm />
      </div>

      <div className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-neutral-800 text-left text-neutral-200">
            <tr>
              <th className="px-4 py-2">Name</th>
              <th className="px-4 py-2">Email</th>
              <th className="px-4 py-2">Role</th>
              <th className="px-4 py-2">Batches</th>
            </tr>
          </thead>
          <tbody>
            {trainers.map((t) => (
              <tr key={t.id} className="border-t border-neutral-800">
                <td className="px-4 py-2">{t.name}</td>
                <td className="px-4 py-2">{t.email}</td>
                <td className="px-4 py-2">
                  <span className="text-xs bg-neutral-800 text-yellow-400 rounded-full px-2 py-1">
                    {t.role}
                  </span>
                </td>
                <td className="px-4 py-2">{t.trainerOfBatches.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
