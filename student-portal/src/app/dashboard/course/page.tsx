import Image from "next/image";
import { redirect } from "next/navigation";
import { getStudentSession, clearStudentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getGoogleDriveEmbedUrl, getGoogleDriveThumbnailUrl } from "@/lib/video";
import Sidebar from "../sidebar";
import Topbar from "../topbar";
import CourseGrid from "./course-grid";

const SKIP_LOGIN = process.env.SKIP_STUDENT_LOGIN === "true";

export default async function CoursePage({
  searchParams,
}: {
  searchParams: Promise<{ as?: string }>;
}) {
  const session = await getStudentSession();
  const { as } = await searchParams;

  if (!session && !SKIP_LOGIN) redirect("/login");

  const student = session
    ? await prisma.student.findUnique({ where: { id: session.studentId } })
    : as
      ? await prisma.student.findUnique({ where: { id: as } })
      : await prisma.student.findFirst({ orderBy: { createdAt: "asc" } });

  if (!student) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-black px-4">
        <p className="text-sm text-neutral-400">No student found.</p>
      </main>
    );
  }

  if (session && student.accessBlocked) {
    await clearStudentSession();
    redirect("/login");
  }

  const lessons = await prisma.courseLesson.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });

  const items = lessons.map((lesson) => ({
    id: lesson.id,
    order: lesson.order,
    title: lesson.title,
    description: lesson.description,
    passcode: lesson.passcode,
    embedUrl: getGoogleDriveEmbedUrl(lesson.videoUrl),
    thumbnailUrl: getGoogleDriveThumbnailUrl(lesson.videoUrl),
    rawUrl: lesson.videoUrl,
  }));

  const recordedCourseOnly = student.recordedCourseAccess && !student.batchId;

  return (
    <div className="min-h-screen flex bg-black">
      <Sidebar recordedCourseOnly={recordedCourseOnly} />
      <div className="flex-1 min-w-0">
        <Topbar studentName={student.name} />
        <main className="px-4 md:px-6 pb-10 space-y-6">
          <div>
            <h1 className="text-2xl font-semibold text-yellow-400">Recorded Course</h1>
            <p className="text-sm text-neutral-400">
              Self-paced AI-app-building course. Click any lesson to play it — use the player's
              fullscreen button for the full-screen view.
            </p>
          </div>

          <CourseGrid items={items} />

          {recordedCourseOnly && (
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
                  Reach out to the BuildMy Ai Freedom team directly for any questions about the
                  course.
                </p>
                <p className="text-sm text-neutral-300 mt-2">
                  📞{" "}
                  <a href="tel:+919109637004" className="hover:text-yellow-400">
                    +91 91096 37004
                  </a>
                </p>
                <p className="text-sm text-neutral-300">
                  ✉️{" "}
                  <a href="mailto:buildmyaiapp@gmail.com" className="hover:text-yellow-400">
                    buildmyaiapp@gmail.com
                  </a>
                </p>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
