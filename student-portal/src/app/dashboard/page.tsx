import { redirect } from "next/navigation";
import { getStudentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import LogoutButton from "./logout-button";

const STAGE_LABELS: Record<string, string> = {
  TOKEN_PAID: "Token paid — qualification call pending",
  QUALIFICATION_SCHEDULED: "Qualification call scheduled",
  QUALIFICATION_DONE: "Qualification call done",
  FULL_PAID: "Enrolled — full payment received",
  TRAINING: "In training",
  COMPLETED: "Course completed",
  DROPPED: "Dropped",
};

export default async function DashboardPage() {
  const session = await getStudentSession();
  if (!session) redirect("/login");

  const student = await prisma.student.findUnique({
    where: { id: session.studentId },
    include: {
      batch: { include: { trainer: true, sessions: { orderBy: { scheduledAt: "asc" } } } },
      progress: { orderBy: { createdAt: "desc" } },
      payments: { orderBy: { paidAt: "desc" } },
    },
  });

  if (!student) redirect("/login");

  const now = new Date();
  const upcoming = student.batch?.sessions.filter((s) => s.scheduledAt >= now) ?? [];
  const past = student.batch?.sessions.filter((s) => s.scheduledAt < now) ?? [];

  return (
    <main className="min-h-screen bg-neutral-50 px-4 py-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Hi {student.name}</h1>
            <p className="text-sm text-neutral-500">{STAGE_LABELS[student.stage] ?? student.stage}</p>
          </div>
          <LogoutButton />
        </div>

        <section className="bg-white rounded-xl shadow p-5">
          <h2 className="font-medium mb-3">Your batch</h2>
          {student.batch ? (
            <div className="text-sm space-y-1">
              <p><span className="text-neutral-500">Batch:</span> {student.batch.name}</p>
              <p><span className="text-neutral-500">Days:</span> {student.batch.classDays}</p>
              <p><span className="text-neutral-500">Time:</span> {student.batch.classTime}</p>
              <p>
                <span className="text-neutral-500">Trainer:</span>{" "}
                {student.batch.trainer?.name ?? "To be assigned"}
              </p>
              {student.batch.whatsappGroupLink && (
                <p>
                  <a
                    href={student.batch.whatsappGroupLink}
                    target="_blank"
                    className="text-green-700 underline"
                  >
                    Join batch WhatsApp group
                  </a>
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-neutral-500">
              You haven&apos;t been assigned to a batch yet — this updates once your qualification
              call and full payment are complete.
            </p>
          )}
        </section>

        <section className="bg-white rounded-xl shadow p-5">
          <h2 className="font-medium mb-3">Upcoming sessions</h2>
          {upcoming.length === 0 && (
            <p className="text-sm text-neutral-500">No upcoming sessions scheduled yet.</p>
          )}
          <ul className="space-y-3">
            {upcoming.map((s) => (
              <li key={s.id} className="text-sm border rounded-md p-3">
                <p className="font-medium">{s.title}</p>
                <p className="text-neutral-500">
                  {s.scheduledAt.toLocaleString("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
                {s.zoomLink && (
                  <a href={s.zoomLink} target="_blank" className="text-blue-700 underline">
                    Join on Zoom
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-white rounded-xl shadow p-5">
          <h2 className="font-medium mb-3">Past sessions & recordings</h2>
          {past.length === 0 && (
            <p className="text-sm text-neutral-500">No past sessions yet.</p>
          )}
          <ul className="space-y-3">
            {past.map((s) => (
              <li key={s.id} className="text-sm border rounded-md p-3">
                <p className="font-medium">{s.title}</p>
                <p className="text-neutral-500">
                  {s.scheduledAt.toLocaleDateString("en-IN", { dateStyle: "medium" })}
                </p>
                {s.recordingUrl ? (
                  <>
                    <a href={s.recordingUrl} target="_blank" className="text-blue-700 underline">
                      Watch recording
                    </a>
                    {s.recordingPasscode && (
                      <span className="text-neutral-500"> &middot; passcode: {s.recordingPasscode}</span>
                    )}
                  </>
                ) : (
                  <span className="text-neutral-400">Recording not uploaded yet</span>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-white rounded-xl shadow p-5">
          <h2 className="font-medium mb-3">Your progress</h2>
          {student.progress.length === 0 && (
            <p className="text-sm text-neutral-500">No progress entries yet.</p>
          )}
          <ul className="space-y-3">
            {student.progress.map((p) => (
              <li key={p.id} className="text-sm border rounded-md p-3">
                <div className="flex items-center justify-between">
                  <p className="font-medium">{p.title}</p>
                  {p.score !== null && (
                    <span className="text-xs bg-neutral-100 rounded-full px-2 py-1">
                      {p.score}/100
                    </span>
                  )}
                </div>
                {p.notes && <p className="text-neutral-500 mt-1">{p.notes}</p>}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
