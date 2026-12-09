import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import { updateRecording, updatePrerequisite } from "./actions";
import { SubmitButton } from "@/components/submit-button";

const inputClass =
  "border border-neutral-700 bg-neutral-950 text-neutral-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-400";
const buttonClass =
  "bg-yellow-400 text-black rounded-md px-3 py-2 text-sm font-medium hover:bg-yellow-300";

export default async function RecordingsPage() {
  await requireAdmin();

  const batches = await prisma.batch.findMany({
    include: { sessions: { orderBy: { classNumber: "asc" } } },
    orderBy: { startDate: "desc" },
  });

  return (
    <main className="px-4 py-8 max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-yellow-400">Recordings</h1>
        <p className="text-sm text-neutral-400">
          Paste the Zoom cloud recording link for each class once it&apos;s ready. Students see
          it immediately on their dashboard.
        </p>
      </div>

      {batches.map((batch) => (
        <section key={batch.id} className="space-y-3">
          <h2 className="font-medium">{batch.name}</h2>

          <form
            action={updatePrerequisite}
            className="bg-neutral-900 border border-yellow-400/30 rounded-xl shadow-lg p-4 flex flex-col gap-3"
          >
            <input type="hidden" name="batchId" value={batch.id} />
            <div>
              <span className="text-xs bg-yellow-400/10 text-yellow-400 border border-yellow-400/30 rounded-full px-2 py-1">
                Prerequisite — before Class 1
              </span>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                name="prerequisiteUrl"
                placeholder="Prerequisite video/recording link"
                defaultValue={batch.prerequisiteUrl ?? ""}
                className={`flex-1 min-w-[200px] ${inputClass}`}
              />
              <input
                name="prerequisitePasscode"
                placeholder="Passcode (optional)"
                defaultValue={batch.prerequisitePasscode ?? ""}
                className={`w-full sm:w-40 ${inputClass}`}
              />
            </div>
            <textarea
              name="prerequisiteInstructions"
              placeholder="What students must do before Class 1 (steps, setup, tasks)..."
              defaultValue={batch.prerequisiteInstructions ?? ""}
              rows={3}
              className={inputClass}
            />
            <SubmitButton className={`self-start ${buttonClass}`}>Save</SubmitButton>
          </form>

          <div className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-lg divide-y divide-neutral-800">
            {batch.sessions.map((s) => (
              <form
                key={s.id}
                action={updateRecording}
                className="p-4 flex flex-col sm:flex-row sm:items-center gap-3"
              >
                <input type="hidden" name="sessionId" value={s.id} />
                <div className="sm:w-48 shrink-0">
                  <span className="text-xs bg-neutral-800 text-yellow-400 rounded-full px-2 py-1">
                    Class {s.classNumber}
                  </span>
                  <p className="text-sm font-medium mt-1 truncate">{s.title}</p>
                  <p className="text-xs text-neutral-400">
                    {s.scheduledAt
                      ? s.scheduledAt.toLocaleDateString("en-IN", { dateStyle: "medium" })
                      : "Date not set"}
                  </p>
                </div>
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
                  className={`w-full sm:w-40 ${inputClass}`}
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
