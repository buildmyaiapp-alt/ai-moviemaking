import { redirect } from "next/navigation";
import { getStudentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import LogoutButton from "./logout-button";

// TEMP: while we're testing the rest of the app, login is bypassed when
// SKIP_STUDENT_LOGIN=true (set in .env). Flip it back to "false" to
// re-require WhatsApp OTP login before going live.
const SKIP_LOGIN = process.env.SKIP_STUDENT_LOGIN === "true";

const STAGE_LABELS: Record<string, string> = {
  TOKEN_PAID: "Token paid — qualification call pending",
  QUALIFICATION_SCHEDULED: "Qualification call scheduled",
  QUALIFICATION_DONE: "Qualification call done",
  FULL_PAID: "Enrolled — full payment received",
  TRAINING: "In training",
  COMPLETED: "Course completed",
  DROPPED: "Dropped",
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ as?: string }>;
}) {
  const session = await getStudentSession();
  const { as } = await searchParams;

  if (!session && !SKIP_LOGIN) redirect("/login");

  const include = {
    batch: { include: { trainer: true, sessions: { orderBy: { scheduledAt: "asc" as const } } } },
    progress: { orderBy: { createdAt: "desc" as const } },
    payments: { orderBy: { paidAt: "desc" as const } },
  };

  const student = session
    ? await prisma.student.findUnique({ where: { id: session.studentId }, include })
    : as
      ? await prisma.student.findUnique({ where: { id: as }, include })
      : await prisma.student.findFirst({ orderBy: { createdAt: "asc" }, include });

  if (!student) {
    if (SKIP_LOGIN) {
      return (
        <main className="min-h-screen flex items-center justify-center bg-black px-4">
          <p className="text-sm text-neutral-400">
            No students yet — add one from /admin/dashboard, then reload this page.
          </p>
        </main>
      );
    }
    redirect("/login");
  }

  const now = new Date();
  const upcoming = student.batch?.sessions.filter((s) => s.scheduledAt >= now) ?? [];
  const past = student.batch?.sessions.filter((s) => s.scheduledAt < now) ?? [];

  return (
    <main className="min-h-screen bg-black px-4 py-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {!session && SKIP_LOGIN && (
          <div className="bg-yellow-400/10 text-yellow-400 border border-yellow-400/30 text-xs rounded-md px-3 py-2">
            Test mode — login is bypassed. Viewing as <strong>{student.name}</strong>. Add
            <code className="mx-1">?as=&lt;studentId&gt;</code> to the URL to preview a different
            student.
          </div>
        )}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-yellow-400">Hi {student.name}</h1>
            <p className="text-sm text-neutral-400">{STAGE_LABELS[student.stage] ?? student.stage}</p>
          </div>
          {session && <LogoutButton />}
        </div>

        <section className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-lg p-5">
          <h2 className="font-medium mb-3 text-yellow-400">Your batch</h2>
          {student.batch ? (
            <div className="text-sm space-y-1">
              <p><span className="text-neutral-400">Batch:</span> {student.batch.name}</p>
              <p><span className="text-neutral-400">Days:</span> {student.batch.classDays}</p>
              <p><span className="text-neutral-400">Time:</span> {student.batch.classTime}</p>
              <p>
                <span className="text-neutral-400">Trainer:</span>{" "}
                {student.batch.trainer?.name ?? "To be assigned"}
              </p>
              {student.batch.whatsappGroupLink && (
                <p>
                  <a
                    href={student.batch.whatsappGroupLink}
                    target="_blank"
                    className="text-green-400 underline"
                  >
                    Join batch WhatsApp group
                  </a>
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-neutral-400">
              You haven&apos;t been assigned to a batch yet — this updates once your qualification
              call and full payment are complete.
            </p>
          )}
        </section>

        <section className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-lg p-5">
          <h2 className="font-medium mb-3 text-yellow-400">Upcoming sessions</h2>
          {upcoming.length === 0 && (
            <p className="text-sm text-neutral-400">No upcoming sessions scheduled yet.</p>
          )}
          <ul className="space-y-3">
            {upcoming.map((s) => (
              <li key={s.id} className="text-sm border border-neutral-800 rounded-md p-3">
                <p className="font-medium">{s.title}</p>
                <p className="text-neutral-400">
                  {s.scheduledAt.toLocaleString("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
                {s.zoomLink && (
                  <a href={s.zoomLink} target="_blank" className="text-yellow-400 underline">
                    Join on Zoom
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-lg p-5">
          <h2 className="font-medium mb-3 text-yellow-400">Past sessions & recordings</h2>
          {past.length === 0 && (
            <p className="text-sm text-neutral-400">No past sessions yet.</p>
          )}
          <ul className="space-y-3">
            {past.map((s) => (
              <li key={s.id} className="text-sm border border-neutral-800 rounded-md p-3">
                <p className="font-medium">{s.title}</p>
                <p className="text-neutral-400">
                  {s.scheduledAt.toLocaleDateString("en-IN", { dateStyle: "medium" })}
                </p>
                {s.recordingUrl ? (
                  <>
                    <a href={s.recordingUrl} target="_blank" className="text-yellow-400 underline">
                      Watch recording
                    </a>
                    {s.recordingPasscode && (
                      <span className="text-neutral-400"> &middot; passcode: {s.recordingPasscode}</span>
                    )}
                  </>
                ) : (
                  <span className="text-neutral-500">Recording not uploaded yet</span>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-lg p-5">
          <h2 className="font-medium mb-3 text-yellow-400">Your progress</h2>
          {student.progress.length === 0 && (
            <p className="text-sm text-neutral-400">No progress entries yet.</p>
          )}
          <ul className="space-y-3">
            {student.progress.map((p) => (
              <li key={p.id} className="text-sm border border-neutral-800 rounded-md p-3">
                <div className="flex items-center justify-between">
                  <p className="font-medium">{p.title}</p>
                  {p.score !== null && (
                    <span className="text-xs bg-neutral-800 text-yellow-400 rounded-full px-2 py-1">
                      {p.score}/100
                    </span>
                  )}
                </div>
                {p.notes && <p className="text-neutral-400 mt-1">{p.notes}</p>}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
