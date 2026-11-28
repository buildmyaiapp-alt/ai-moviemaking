import Link from "next/link";
import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import AddStudentForm from "./add-student-form";

const STAGE_LABELS: Record<string, string> = {
  TOKEN_PAID: "Token paid",
  QUALIFICATION_SCHEDULED: "Call scheduled",
  QUALIFICATION_DONE: "Call done",
  FULL_PAID: "Full paid",
  TRAINING: "In training",
  COMPLETED: "Completed",
  DROPPED: "Dropped",
};

export default async function AdminDashboardPage() {
  await requireAdmin();

  const students = await prisma.student.findMany({
    include: { batch: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="px-4 py-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Students</h1>
        <AddStudentForm />
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-neutral-100 text-left">
            <tr>
              <th className="px-4 py-2">Name</th>
              <th className="px-4 py-2">Phone</th>
              <th className="px-4 py-2">Stage</th>
              <th className="px-4 py-2">Batch</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id} className="border-t">
                <td className="px-4 py-2">{s.name}</td>
                <td className="px-4 py-2">{s.phone}</td>
                <td className="px-4 py-2">
                  <span className="text-xs bg-neutral-100 rounded-full px-2 py-1">
                    {STAGE_LABELS[s.stage] ?? s.stage}
                  </span>
                </td>
                <td className="px-4 py-2">{s.batch?.name ?? "—"}</td>
                <td className="px-4 py-2 text-right">
                  <Link href={`/admin/students/${s.id}`} className="text-blue-700 underline">
                    Manage
                  </Link>
                </td>
              </tr>
            ))}
            {students.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-neutral-500">
                  No students yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
