import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import { addSession, addRecording } from "./actions";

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
      sessions: { orderBy: { scheduledAt: "asc" } },
    },
  });
  if (!batch) notFound();

  return (
    <main className="px-4 py-8 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{batch.name}</h1>
        <p className="text-sm text-neutral-500">
          {batch.classDays} · {batch.classTime} · Trainer: {batch.trainer?.name ?? "Unassigned"} ·{" "}
          {batch.students.length} students
        </p>
      </div>

      <section className="bg-white rounded-xl shadow p-5 space-y-3">
        <h2 className="font-medium">Add a session</h2>
        <form action={addSession} className="space-y-2">
          <input type="hidden" name="batchId" value={batch.id} />
          <input
            name="title"
            placeholder="e.g. Session 3: Building the UI"
            required
            className="w-full border rounded-md px-3 py-2 text-sm"
          />
          <input
            name="scheduledAt"
            type="datetime-local"
            required
            className="w-full border rounded-md px-3 py-2 text-sm"
          />
          <input
            name="zoomLink"
            placeholder="Zoom join link"
            className="w-full border rounded-md px-3 py-2 text-sm"
          />
          <button className="bg-black text-white rounded-md px-3 py-2 text-sm">Add session</button>
        </form>
      </section>

      <section className="space-y-3">
        <h2 className="font-medium">Sessions</h2>
        {batch.sessions.map((s) => (
          <div key={s.id} className="bg-white rounded-xl shadow p-4 space-y-2">
            <p className="font-medium">{s.title}</p>
            <p className="text-sm text-neutral-500">
              {s.scheduledAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
            </p>
            {s.recordingUrl && (
              <p className="text-sm text-green-700">
                Recording saved{s.recordingPasscode ? ` (passcode: ${s.recordingPasscode})` : ""}
              </p>
            )}
            <form action={addRecording} className="flex gap-2 flex-wrap items-center">
              <input type="hidden" name="sessionId" value={s.id} />
              <input type="hidden" name="batchId" value={batch.id} />
              <input
                name="recordingUrl"
                placeholder="Zoom cloud recording link"
                defaultValue={s.recordingUrl ?? ""}
                className="border rounded-md px-3 py-2 text-sm flex-1 min-w-[200px]"
              />
              <input
                name="recordingPasscode"
                placeholder="Passcode (optional)"
                defaultValue={s.recordingPasscode ?? ""}
                className="border rounded-md px-3 py-2 text-sm w-40"
              />
              <button className="bg-black text-white rounded-md px-3 py-2 text-sm">Save</button>
            </form>
          </div>
        ))}
        {batch.sessions.length === 0 && (
          <p className="text-sm text-neutral-500">No sessions added yet.</p>
        )}
      </section>
    </main>
  );
}
