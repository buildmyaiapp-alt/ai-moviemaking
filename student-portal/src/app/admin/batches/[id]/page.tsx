import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import { updateSession } from "./actions";

const inputClass =
  "border border-neutral-700 bg-neutral-950 text-neutral-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-400";
const buttonClass =
  "bg-yellow-400 text-black rounded-md px-3 py-2 text-sm font-medium hover:bg-yellow-300";

function toLocalInputValue(date: Date | null) {
  if (!date) return "";
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

export default async function BatchDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const batch = await prisma.batch.findUnique({
    where: { id },
    include: {
      trainer: true,
      students: true,
      sessions: { orderBy: { classNumber: "asc" } },
    },
  });
  if (!batch) notFound();

  return (
    <main className="px-4 py-8 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-yellow-400">{batch.name}</h1>
        <p className="text-sm text-neutral-400">
          {batch.classDays} · {batch.classTime} · Trainer: {batch.trainer?.name ?? "Unassigned"} ·{" "}
          {batch.students.length} students
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="font-medium text-yellow-400">Classes ({batch.sessions.length})</h2>
        {batch.sessions.map((s) => (
          <div
            key={s.id}
            className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-lg p-4 space-y-2"
          >
            <div className="flex items-center gap-2">
              <span className="text-xs bg-neutral-800 text-yellow-400 rounded-full px-2 py-1 shrink-0">
                Class {s.classNumber}
              </span>
              {s.scheduledAt && (
                <span className="text-sm text-neutral-400">
                  {s.scheduledAt.toLocaleString("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>
              )}
            </div>
            <form action={updateSession} className="space-y-2">
              <input type="hidden" name="sessionId" value={s.id} />
              <input type="hidden" name="batchId" value={batch.id} />
              <input
                name="title"
                defaultValue={s.title}
                placeholder="Class title"
                className={`w-full ${inputClass}`}
              />
              <div className="flex gap-2 flex-wrap items-center">
                <input
                  name="scheduledAt"
                  type="datetime-local"
                  defaultValue={toLocalInputValue(s.scheduledAt)}
                  className={inputClass}
                />
                <input
                  name="zoomLink"
                  placeholder="Zoom join link"
                  defaultValue={s.zoomLink ?? ""}
                  className={`flex-1 min-w-[180px] ${inputClass}`}
                />
              </div>
              <div className="flex gap-2 flex-wrap items-center">
                <input
                  name="recordingUrl"
                  placeholder="Zoom cloud recording link"
                  defaultValue={s.recordingUrl ?? ""}
                  className={`flex-1 min-w-[200px] ${inputClass}`}
                />
                <input
                  name="recordingPasscode"
                  placeholder="Passcode (optional)"
                  defaultValue={s.recordingPasscode ?? ""}
                  className={`w-40 ${inputClass}`}
                />
                <button className={buttonClass}>Save</button>
              </div>
            </form>
          </div>
        ))}
      </section>
    </main>
  );
}
