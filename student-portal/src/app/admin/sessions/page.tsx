import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import { updateSession } from "./actions";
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

export default async function SessionsPage() {
  await requireAdmin();

  const batches = await prisma.batch.findMany({
    include: { sessions: { orderBy: { classNumber: "asc" } } },
    orderBy: { startDate: "desc" },
  });

  return (
    <main className="px-4 py-8 max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-yellow-400">Sessions</h1>
        <p className="text-sm text-neutral-400">
          Set each class&apos;s title, date/time and Zoom join link. To add recordings after
          class, use the Recordings page instead.
        </p>
      </div>

      {batches.map((batch) => (
        <section key={batch.id} className="space-y-3">
          <h2 className="font-medium">{batch.name}</h2>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-lg divide-y divide-neutral-800">
            {batch.sessions.map((s) => (
              <form
                key={s.id}
                action={updateSession}
                className="p-4 flex flex-col sm:flex-row sm:items-center gap-3"
              >
                <input type="hidden" name="sessionId" value={s.id} />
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
      ))}
      {batches.length === 0 && (
        <p className="text-sm text-neutral-400">No batches yet — create one from Batches.</p>
      )}
    </main>
  );
}
