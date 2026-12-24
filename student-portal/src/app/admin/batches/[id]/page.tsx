import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import { updateSession } from "./actions";
import EditBatchForm from "./edit-batch-form";
import { SubmitButton } from "@/components/submit-button";

const inputClass =
  "border border-neutral-700 bg-neutral-950 text-neutral-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-400";
const buttonClass =
  "bg-yellow-400 text-black rounded-md px-3 py-2 text-sm font-medium hover:bg-yellow-300";

function toLocalDateValue(date: Date | null) {
  if (!date) return "";
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

function toLocalTimeValue(date: Date | null) {
  if (!date) return "";
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60000);
  return local.toISOString().slice(11, 16);
}

export default async function BatchDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const [batch, trainers] = await Promise.all([
    prisma.batch.findUnique({
      where: { id },
      include: {
        trainer: true,
        students: true,
        sessions: { orderBy: { classNumber: "asc" } },
      },
    }),
    prisma.admin.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!batch) notFound();

  return (
    <main className="px-4 py-8 max-w-3xl mx-auto space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-yellow-400">{batch.name}</h1>
          <p className="text-sm text-neutral-400">
            {batch.classDays} · {batch.classTime} · Trainer: {batch.trainer?.name ?? "Unassigned"} ·{" "}
            {batch.students.length} students
          </p>
        </div>
        <EditBatchForm batch={batch} trainers={trainers} />
      </div>

      <section className="space-y-3">
        <h2 className="font-medium text-yellow-400">Students ({batch.students.length})</h2>
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-lg divide-y divide-neutral-800">
          {batch.students
            .slice()
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((s) => (
              <Link
                key={s.id}
                href={`/admin/students/${s.id}`}
                className="p-4 flex items-center justify-between hover:bg-neutral-800"
              >
                <span className="font-medium">{s.name}</span>
                <span className="text-sm text-neutral-400">{s.phone}</span>
              </Link>
            ))}
          {batch.students.length === 0 && (
            <p className="p-4 text-sm text-neutral-400">No students in this batch yet.</p>
          )}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-medium text-yellow-400">Classes ({batch.sessions.length})</h2>
          <Link href="/admin/recordings" className="text-sm text-yellow-400 underline">
            Add recordings →
          </Link>
        </div>
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-lg divide-y divide-neutral-800">
          {batch.sessions.map((s) => (
            <form
              key={s.id}
              action={updateSession}
              className="p-4 flex flex-col sm:flex-row sm:items-center gap-3"
            >
              <input type="hidden" name="sessionId" value={s.id} />
              <input type="hidden" name="batchId" value={batch.id} />
              <span className="text-xs bg-neutral-800 text-yellow-400 rounded-full px-2 py-1 shrink-0">
                Class {s.classNumber}
              </span>
              <input
                name="title"
                defaultValue={s.title}
                placeholder="Class title"
                className={`sm:w-56 ${inputClass}`}
              />
              <input
                name="scheduledDate"
                type="date"
                defaultValue={toLocalDateValue(s.scheduledAt)}
                className={inputClass}
              />
              <input
                name="scheduledTime"
                type="time"
                defaultValue={toLocalTimeValue(s.scheduledAt)}
                className={inputClass}
              />
              <input
                name="zoomLink"
                placeholder="Zoom join link"
                defaultValue={s.zoomLink ?? ""}
                className={`flex-1 min-w-[180px] ${inputClass}`}
              />
              <SubmitButton className={buttonClass}>Save</SubmitButton>
            </form>
          ))}
        </div>
      </section>
    </main>
  );
}
