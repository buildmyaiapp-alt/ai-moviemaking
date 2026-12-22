import Image from "next/image";
import { redirect } from "next/navigation";
import {
  GraduationCap,
  Calendar,
  Clock,
  User,
  PlayCircle,
  Video,
  Folder,
  ClipboardCheck,
  KeyRound,
  Layers,
} from "lucide-react";
import { getStudentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getGoogleDriveEmbedUrl } from "@/lib/video";
import Sidebar from "./sidebar";
import Topbar from "./topbar";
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
    batch: {
      include: {
        trainer: true,
        sessions: { orderBy: { classNumber: "asc" as const } },
        prerequisiteLinks: { orderBy: { createdAt: "asc" as const } },
      },
    },
    progress: { orderBy: { createdAt: "desc" as const } },
    payments: { orderBy: { paidAt: "desc" as const } },
    attendance: true,
    credentials: { orderBy: { createdAt: "desc" as const } },
  };

  const student = session
    ? await prisma.student.findUnique({ where: { id: session.studentId }, include })
    : as
      ? await prisma.student.findUnique({ where: { id: as }, include })
      : await prisma.student.findFirst({ orderBy: { createdAt: "asc" }, include });

  const courseLessons = await prisma.courseLesson.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });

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
  const classes = student.batch?.sessions ?? [];
  const upcoming = classes.filter((s) => s.scheduledAt && s.scheduledAt >= now);
  const scored = student.progress.filter((p) => p.score !== null);
  const overallProgress = scored.length
    ? Math.round(scored.reduce((sum, p) => sum + (p.score ?? 0), 0) / scored.length)
    : 0;
  const attendanceBySession = new Map(student.attendance.map((a) => [a.sessionId, a.status]));
  const presentCount = student.attendance.filter((a) => a.status === "PRESENT").length;

  return (
    <div className="min-h-screen flex bg-black">
      <Sidebar />
      <div className="flex-1 min-w-0">
        <Topbar
          studentName={student.name}
          bannerText={
            !session && SKIP_LOGIN
              ? `Test mode — login is bypassed. Viewing as ${student.name}. Add ?as=<studentId> to the URL to preview a different student.`
              : undefined
          }
        />

        <main className="px-4 md:px-6 pb-10 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">
                Hi <span className="text-yellow-400">{student.name}</span> 👋
              </h1>
              <p className="text-sm text-neutral-400">
                {STAGE_LABELS[student.stage] ?? student.stage}
              </p>
            </div>
            {session && <LogoutButton />}
          </div>

          <section className="relative overflow-hidden bg-neutral-900 border border-neutral-800 rounded-2xl shadow-lg p-6">
            <div className="relative z-10 flex items-start gap-4">
              <div className="w-14 h-14 rounded-full bg-yellow-400/10 border border-yellow-400/30 flex items-center justify-center shrink-0">
                <GraduationCap className="text-yellow-400" size={26} />
              </div>
              <div>
                <h2 className="text-xl font-semibold">Your Batch</h2>
                {student.batch ? (
                  <p className="text-yellow-400 font-medium">{student.batch.name}</p>
                ) : (
                  <p className="text-sm text-neutral-400 max-w-md">
                    You haven&apos;t been assigned to a batch yet — this updates once your
                    qualification call and full payment are complete.
                  </p>
                )}
              </div>
            </div>

            {student.batch && (
              <div className="relative z-10 mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="flex items-center gap-3 bg-black/40 border border-neutral-800 rounded-xl px-4 py-3">
                  <Calendar className="text-yellow-400 shrink-0" size={20} />
                  <div>
                    <p className="text-xs text-neutral-400">Days</p>
                    <p className="text-sm font-medium">{student.batch.classDays}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-black/40 border border-neutral-800 rounded-xl px-4 py-3">
                  <Clock className="text-yellow-400 shrink-0" size={20} />
                  <div>
                    <p className="text-xs text-neutral-400">Time</p>
                    <p className="text-sm font-medium">{student.batch.classTime}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-black/40 border border-neutral-800 rounded-xl px-4 py-3">
                  <User className="text-yellow-400 shrink-0" size={20} />
                  <div>
                    <p className="text-xs text-neutral-400">Trainer</p>
                    <p className="text-sm font-medium">
                      {student.batch.trainer?.name ?? "To be assigned"}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {student.batch?.whatsappGroupLink && (
              <a
                href={student.batch.whatsappGroupLink}
                target="_blank"
                className="relative z-10 inline-block mt-4 text-sm text-green-400 underline"
              >
                Join batch WhatsApp group
              </a>
            )}

            {/* decorative gradient accent, standing in for a hero photo */}
            <div
              className="pointer-events-none absolute inset-y-0 right-0 w-1/3 opacity-30"
              style={{
                background:
                  "radial-gradient(circle at 80% 50%, rgba(250,204,21,0.35), transparent 60%)",
              }}
            />
          </section>

          <section
            id="upcoming-sessions"
            className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-lg p-5 scroll-mt-4"
          >
            <div className="flex items-center gap-2 mb-3">
              <PlayCircle className="text-yellow-400" size={20} />
              <h2 className="font-semibold">Upcoming Sessions</h2>
            </div>
            {upcoming.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center py-8 border border-dashed border-neutral-800 rounded-xl">
                <Calendar className="text-neutral-600 mb-2" size={28} />
                <p className="text-sm text-neutral-400">No upcoming sessions scheduled yet.</p>
                <p className="text-xs text-neutral-500">Check back soon for the next session.</p>
              </div>
            ) : (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {upcoming.map((s) => (
                  <li key={s.id} className="text-sm border border-neutral-800 rounded-xl p-3">
                    <p className="font-medium">{s.title}</p>
                    <p className="text-neutral-400">
                      {s.scheduledAt?.toLocaleString("en-IN", {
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
            )}
          </section>

          <section
            id="attendance"
            className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-lg p-5 scroll-mt-4"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="text-yellow-400" size={20} />
                <h2 className="font-semibold">Attendance</h2>
              </div>
              {classes.length > 0 && (
                <span className="text-xs bg-neutral-800 text-yellow-400 rounded-full px-2 py-1">
                  {presentCount}/{classes.length} classes attended
                </span>
              )}
            </div>
            {classes.length === 0 ? (
              <p className="text-sm text-neutral-400">No classes set up for your batch yet.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {classes.map((s) => {
                  const status = attendanceBySession.get(s.id);
                  const label =
                    status === "PRESENT" ? "Present" : status === "ABSENT" ? "Absent" : "Not marked";
                  const badgeClass =
                    status === "PRESENT"
                      ? "bg-green-500/20 text-green-400 border border-green-500/40"
                      : status === "ABSENT"
                        ? "bg-red-500/20 text-red-400 border border-red-500/40"
                        : "bg-neutral-800 text-neutral-400 border border-neutral-700";
                  return (
                    <div
                      key={s.id}
                      className="border border-neutral-800 rounded-xl p-3 flex flex-col items-center gap-2 text-center"
                    >
                      <p className="text-xs text-neutral-400">Class {s.classNumber}</p>
                      <span className={`text-xs rounded-full px-2 py-1 ${badgeClass}`}>{label}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {((student.batch?.prerequisiteLinks.length ?? 0) > 0 ||
            student.batch?.prerequisiteInstructions) && (
            <section
              id="prerequisite"
              className="bg-neutral-900 border border-yellow-400/40 rounded-2xl shadow-lg p-5 scroll-mt-4"
            >
              <div className="flex items-center gap-2 mb-3">
                <PlayCircle className="text-yellow-400" size={20} />
                <h2 className="font-semibold">Prerequisite — Before Class 1</h2>
              </div>
              <p className="text-sm text-neutral-400 mb-3">
                Please complete this before your first class.
              </p>
              {(student.batch?.prerequisiteLinks.length ?? 0) > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                  {student.batch?.prerequisiteLinks.map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      className="border border-neutral-800 rounded-xl p-3 flex flex-col gap-1 hover:border-yellow-400/40"
                    >
                      <span className="text-sm font-medium flex items-center gap-1">
                        <PlayCircle size={14} className="text-yellow-400 shrink-0" />
                        {link.title}
                      </span>
                      {link.passcode && (
                        <span className="text-xs text-neutral-400">
                          Passcode: {link.passcode}
                        </span>
                      )}
                    </a>
                  ))}
                </div>
              )}
              {student.batch?.prerequisiteInstructions && (
                <p className="text-sm text-neutral-300 whitespace-pre-line">
                  {student.batch.prerequisiteInstructions}
                </p>
              )}
            </section>
          )}

          <section
            id="recorded-course"
            className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-lg p-5 scroll-mt-4"
          >
            <div className="flex items-center gap-2 mb-3">
              <Layers className="text-yellow-400" size={20} />
              <h2 className="font-semibold">Recorded Course</h2>
            </div>
            <p className="text-sm text-neutral-400 mb-3">
              Self-paced AI-app-building course — watch these anytime, separate from your live
              class recordings below.
            </p>
            {courseLessons.length === 0 ? (
              <p className="text-sm text-neutral-400">No lessons added yet.</p>
            ) : (
              <div className="space-y-4">
                {courseLessons.map((lesson) => {
                  const embedUrl = getGoogleDriveEmbedUrl(lesson.videoUrl);
                  return (
                    <div
                      key={lesson.id}
                      className="border border-neutral-800 rounded-xl p-3 flex flex-col gap-2"
                    >
                      <span className="text-sm font-medium flex items-center gap-1">
                        <PlayCircle size={14} className="text-yellow-400 shrink-0" />
                        {lesson.order}. {lesson.title}
                      </span>
                      {lesson.description && (
                        <span className="text-xs text-neutral-400">{lesson.description}</span>
                      )}
                      {embedUrl ? (
                        <div className="relative aspect-video w-full max-w-sm rounded-lg overflow-hidden bg-black">
                          <iframe
                            src={embedUrl}
                            allow="autoplay"
                            allowFullScreen
                            className="w-full h-full"
                          />
                          {/* Blocks clicks on Drive's own "open in new window" icon
                              (top-right of its preview), which leads to a page with a
                              download option. Fullscreen/play controls sit lower, unaffected. */}
                          <div className="absolute top-0 right-0 w-14 h-10" />
                        </div>
                      ) : (
                        <a
                          href={lesson.videoUrl}
                          target="_blank"
                          className="text-yellow-400 underline text-sm inline-flex items-center gap-1"
                        >
                          <PlayCircle size={14} /> Watch
                        </a>
                      )}
                      {lesson.passcode && (
                        <span className="text-xs text-neutral-400">
                          Passcode: {lesson.passcode}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section
            id="recordings"
            className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-lg p-5 scroll-mt-4"
          >
            <div className="flex items-center gap-2 mb-3">
              <Video className="text-yellow-400" size={20} />
              <h2 className="font-semibold">Class Recordings</h2>
            </div>
            {classes.length === 0 ? (
              <p className="text-sm text-neutral-400">
                No classes set up for your batch yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {classes.map((s) => (
                  <div
                    key={s.id}
                    className="border border-neutral-800 rounded-xl p-4 flex flex-col gap-2"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-lg bg-yellow-400/10 border border-yellow-400/30 flex items-center justify-center shrink-0">
                        <Folder className="text-yellow-400" size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-neutral-400">Class {s.classNumber}</p>
                        <p className="font-medium text-sm truncate">{s.title}</p>
                      </div>
                    </div>
                    <p className="text-xs text-neutral-400">
                      {s.scheduledAt
                        ? s.scheduledAt.toLocaleDateString("en-IN", { dateStyle: "medium" })
                        : "Date not set yet"}
                    </p>
                    {s.recordingUrl ? (
                      <a
                        href={s.recordingUrl}
                        target="_blank"
                        className="text-yellow-400 underline text-sm inline-flex items-center gap-1"
                      >
                        <PlayCircle size={14} /> Watch recording
                      </a>
                    ) : (
                      <span className="text-neutral-500 text-sm">Recording pending</span>
                    )}
                    {s.recordingPasscode && (
                      <span className="text-xs text-neutral-400">
                        Passcode: {s.recordingPasscode}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section
            id="progress"
            className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-lg p-5 scroll-mt-4"
          >
            <h2 className="font-semibold mb-4">Your Progress</h2>
            {student.progress.length === 0 ? (
              <p className="text-sm text-neutral-400">No progress entries yet.</p>
            ) : (
              <div className="flex flex-col sm:flex-row gap-6">
                <div className="flex flex-col items-center justify-center shrink-0">
                  <div
                    className="w-32 h-32 rounded-full flex items-center justify-center"
                    style={{
                      background: `conic-gradient(#facc15 ${overallProgress * 3.6}deg, #262626 0deg)`,
                    }}
                  >
                    <div className="w-24 h-24 rounded-full bg-neutral-900 flex flex-col items-center justify-center">
                      <span className="text-2xl font-bold">{overallProgress}%</span>
                      <span className="text-[10px] text-neutral-400">Overall Progress</span>
                    </div>
                  </div>
                </div>
                <ul className="flex-1 space-y-3">
                  {student.progress.map((p) => (
                    <li key={p.id} className="text-sm border border-neutral-800 rounded-xl p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium">{p.title}</p>
                        {p.score !== null && (
                          <span className="text-xs bg-neutral-800 text-yellow-400 rounded-full px-2 py-1 shrink-0">
                            {p.score}/100
                          </span>
                        )}
                      </div>
                      {p.notes && <p className="text-neutral-400 mt-1">{p.notes}</p>}
                      {p.score !== null && (
                        <div className="mt-2 h-1.5 rounded-full bg-neutral-800 overflow-hidden">
                          <div
                            className="h-full bg-yellow-400"
                            style={{ width: `${p.score}%` }}
                          />
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <section
            id="credentials"
            className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-lg p-5 scroll-mt-4"
          >
            <div className="flex items-center gap-2 mb-3">
              <KeyRound className="text-yellow-400" size={20} />
              <h2 className="font-semibold">Your Credentials</h2>
            </div>
            {student.credentials.length === 0 ? (
              <p className="text-sm text-neutral-400">
                No login details have been shared yet — your trainer will add them here.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {student.credentials.map((c) => (
                  <div key={c.id} className="border border-neutral-800 rounded-xl p-4">
                    <p className="text-xs text-neutral-400">{c.label}</p>
                    <p className="font-medium text-sm break-all">{c.identifier}</p>
                    {c.password && (
                      <p className="text-neutral-300 text-sm font-mono mt-1">{c.password}</p>
                    )}
                    {c.notes && <p className="text-neutral-500 text-xs mt-1">{c.notes}</p>}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section
            id="resources"
            className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-lg p-5 scroll-mt-4"
          >
            <h2 className="font-semibold mb-2">Resources</h2>
            <p className="text-sm text-neutral-400">
              Course material and downloads will show up here once your trainer adds them.
            </p>
          </section>

          <section
            id="support"
            className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-lg p-5 scroll-mt-4 flex items-center gap-4"
          >
            <Image
              src="/logo.jpg"
              alt="BuildMy Ai Freedom"
              width={40}
              height={40}
              className="rounded-full"
            />
            <div>
              <h2 className="font-semibold">Need help?</h2>
              <p className="text-sm text-neutral-400">
                Message your batch&apos;s WhatsApp group or reach out to the BuildMy Ai Freedom
                team directly.
              </p>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
