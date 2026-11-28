import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import { updateSessionLinks } from "./actions";
import NewSessionForm from "./new-session-form";

const inputClass =
  "border border-neutral-700 bg-neutral-950 text-neutral-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-400";
const buttonClass =
  "bg-yellow-400 text-black rounded-md px-3 py-2 text-sm font-medium hover:bg-yellow-300";

export default async function SessionsPage() {
  await requireAdmin();

  const [sessions, batches] = await Promise.all([
    prisma.session.findMany({ include: { batch: true }, orderBy: { scheduledAt: "desc" } }),
    prisma.batch.findMany({ orderBy: { startDate: "desc" } }),
  ]);

  return (
    <main className="px-4 py-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-yellow-400">Sessions</h1>
        <NewSessionForm batches={batches} />
      </div>

      <div className="space-y-3">
        {sessions.map((s) => (
          <div
            key={s.id}
            className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-lg p-4 space-y-2"
          >
            <div className="flex items-center justify-between flex-wrap gap-1">
              <p className="font-medium">{s.title}</p>
              <span className="text-xs bg-neutral-800 text-yellow-400 rounded-full px-2 py-1">
                {s.batch.name}
              </span>
            </div>
            <p className="text-sm text-neutral-400">
              {s.scheduledAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
            </p>
            <form action={updateSessionLinks} className="flex gap-2 flex-wrap items-center">
              <input type="hidden" name="sessionId" value={s.id} />
              <input
                name="zoomLink"
                placeholder="Zoom join link"
                defaultValue={s.zoomLink ?? ""}
                className={`flex-1 min-w-[200px] ${inputClass}`}
              />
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
            </form>
          </div>
        ))}
        {sessions.length === 0 && (
          <p className="text-sm text-neutral-400">No sessions yet — add one above.</p>
        )}
      </div>
    </main>
  );
}
