import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import AttendanceCell from "./attendance-cell";

export default async function AttendancePage() {
  await requireAdmin();

  const batches = await prisma.batch.findMany({
    include: {
      students: { orderBy: { name: "asc" } },
      sessions: { orderBy: { classNumber: "asc" } },
    },
    orderBy: { startDate: "desc" },
  });

  const sessionIds = batches.flatMap((b) => b.sessions.map((s) => s.id));
  const records = sessionIds.length
    ? await prisma.attendance.findMany({ where: { sessionId: { in: sessionIds } } })
    : [];
  const lookup = new Map(records.map((r) => [`${r.studentId}:${r.sessionId}`, r.status]));

  return (
    <main className="px-4 py-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-yellow-400">Attendance</h1>
        <p className="text-sm text-neutral-400">
          Click a cell to cycle: not marked → present (P) → absent (A) → not marked. Students see
          their own attendance on their dashboard.
        </p>
      </div>

      {batches.map((batch) => (
        <section key={batch.id} className="space-y-3">
          <h2 className="font-medium">{batch.name}</h2>
          {batch.students.length === 0 ? (
            <p className="text-sm text-neutral-400">No students in this batch yet.</p>
          ) : (
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-lg overflow-x-auto">
              <table className="text-sm">
                <thead className="bg-neutral-800 text-left text-neutral-200">
                  <tr>
                    <th className="px-4 py-2 sticky left-0 bg-neutral-800">Student</th>
                    {batch.sessions.map((s) => (
                      <th key={s.id} className="px-2 py-2 text-center">
                        Class {s.classNumber}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {batch.students.map((student) => (
                    <tr key={student.id} className="border-t border-neutral-800">
                      <td className="px-4 py-2 sticky left-0 bg-neutral-900 whitespace-nowrap">
                        {student.name}
                      </td>
                      {batch.sessions.map((s) => (
                        <td key={s.id} className="px-2 py-2 text-center">
                          <AttendanceCell
                            studentId={student.id}
                            sessionId={s.id}
                            initialStatus={
                              (lookup.get(`${student.id}:${s.id}`) as
                                | "PRESENT"
                                | "ABSENT"
                                | undefined) ?? null
                            }
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ))}
      {batches.length === 0 && (
        <p className="text-sm text-neutral-400">No batches yet — create one from Batches.</p>
      )}
    </main>
  );
}
