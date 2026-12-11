import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import {
  updateRecording,
  updatePrerequisiteInstructions,
  addPrerequisiteLink,
  deletePrerequisiteLink,
} from "./actions";
import { SubmitButton } from "@/components/submit-button";

const inputClass =
  "border border-neutral-700 bg-neutral-950 text-neutral-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-400";
const buttonClass =
  "bg-yellow-400 text-black rounded-md px-3 py-2 text-sm font-medium hover:bg-yellow-300";

export default async function RecordingsPage() {
  await requireAdmin();

  const batches = await prisma.batch.findMany({
    include: {
      sessions: { orderBy: { classNumber: "asc" } },
      prerequisiteLinks: { orderBy: { createdAt: "asc" } },
    },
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

          <div className="bg-neutral-900 border border-yellow-400/30 rounded-xl shadow-lg p-4 flex flex-col gap-3">
            <div>
              <span className="text-xs bg-yellow-400/10 text-yellow-400 border border-yellow-400/30 rounded-full px-2 py-1">
                Prerequisite — before Class 1
              </span>
            </div>

            {batch.prerequisiteLinks.length > 0 && (
              <ul className="space-y-2">
                {batch.prerequisiteLinks.map((link) => (
                  <li
                    key={link.id}
                    className="flex items-center justify-between gap-3 border border-neutral-800 rounded-md p-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{link.title}</p>
                      <a
                        href={link.url}
                        target="_blank"
                        className="text-xs text-yellow-400 underline truncate block"
                      >
                        {link.url}
                      </a>
                      {link.passcode && (
                        <p className="text-xs text-neutral-400">Passcode: {link.passcode}</p>
                      )}
                    </div>
                    <form action={deletePrerequisiteLink}>
                      <input type="hidden" name="linkId" value={link.id} />
                      <SubmitButton
                        pendingText="Deleting..."
                        className="text-xs text-red-400 hover:text-red-300 shrink-0"
                      >
                        Delete
                      </SubmitButton>
                    </form>
                  </li>
                ))}
              </ul>
            )}

            <form action={addPrerequisiteLink} className="flex flex-col sm:flex-row gap-3">
              <input type="hidden" name="batchId" value={batch.id} />
              <input
                name="title"
                placeholder="What is this link for? e.g. Install Claude Code"
                required
                className={`sm:w-64 ${inputClass}`}
              />
              <input
                name="url"
                placeholder="Link"
                required
                className={`flex-1 min-w-[160px] ${inputClass}`}
              />
              <input
                name="passcode"
                placeholder="Passcode (optional)"
                className={`w-full sm:w-40 ${inputClass}`}
              />
              <SubmitButton className={buttonClass}>Add link</SubmitButton>
            </form>

            <form action={updatePrerequisiteInstructions} className="flex flex-col gap-2">
              <input type="hidden" name="batchId" value={batch.id} />
              <textarea
                name="prerequisiteInstructions"
                placeholder="What students must do before Class 1 (steps, setup, tasks)..."
                defaultValue={batch.prerequisiteInstructions ?? ""}
                rows={3}
                className={inputClass}
              />
              <SubmitButton className={`self-start ${buttonClass}`}>Save instructions</SubmitButton>
            </form>
          </div>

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
