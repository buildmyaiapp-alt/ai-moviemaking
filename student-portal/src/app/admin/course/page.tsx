import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import { addLesson, deleteLesson } from "./actions";
import { SubmitButton } from "@/components/submit-button";
import { getGoogleDriveEmbedUrl } from "@/lib/video";

const inputClass =
  "border border-neutral-700 bg-neutral-950 text-neutral-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-400";
const buttonClass =
  "bg-yellow-400 text-black rounded-md px-3 py-2 text-sm font-medium hover:bg-yellow-300";

export default async function CoursePage() {
  await requireAdmin();

  const lessons = await prisma.courseLesson.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });

  return (
    <main className="px-4 py-8 max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-yellow-400">Recorded Course</h1>
        <p className="text-sm text-neutral-400">
          This is the self-paced recorded AI-app-building course — not the live class
          recordings. Every student sees this list on their dashboard regardless of batch.
        </p>
      </div>

      <div className="bg-neutral-900 border border-yellow-400/30 rounded-xl p-4 text-sm text-neutral-300 space-y-1">
        <p className="font-medium text-yellow-400">
          Upload each video to Google Drive, then paste its share link below:
        </p>
        <ol className="list-decimal list-inside space-y-0.5 text-neutral-400">
          <li>Upload the video file to your Google Drive.</li>
          <li>
            Right-click it → <span className="text-neutral-200">Share</span> → set access to
            &quot;Anyone with the link&quot; (Viewer).
          </li>
          <li>
            Click the gear/settings icon in the share dialog and{" "}
            <span className="text-neutral-200">
              uncheck &quot;Viewers and commenters can download, print, and copy&quot;
            </span>{" "}
            — this stops students from downloading the file.
          </li>
          <li>Copy the link and paste it in &quot;Video link&quot; below.</li>
        </ol>
        <p className="text-xs text-neutral-500 pt-1">
          Students will see the video playing inline on the page, not as a downloadable file.
          Nothing online is 100% copy-proof (screen recording is always possible), but this stops
          casual downloading.
        </p>
      </div>

      <section className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-lg p-5 space-y-3">
        <h2 className="font-medium text-yellow-400">Lessons</h2>

        {lessons.length > 0 && (
          <ul className="space-y-3">
            {lessons.map((lesson) => {
              const embedUrl = getGoogleDriveEmbedUrl(lesson.videoUrl);
              return (
                <li
                  key={lesson.id}
                  className="flex flex-col gap-2 border border-neutral-800 rounded-md p-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">
                        {lesson.order}. {lesson.title}
                      </p>
                      {lesson.description && (
                        <p className="text-xs text-neutral-400 mt-1">{lesson.description}</p>
                      )}
                      {lesson.passcode && (
                        <p className="text-xs text-neutral-500">Passcode: {lesson.passcode}</p>
                      )}
                    </div>
                    <form action={deleteLesson}>
                      <input type="hidden" name="lessonId" value={lesson.id} />
                      <SubmitButton
                        pendingText="Deleting..."
                        className="text-xs text-red-400 hover:text-red-300 shrink-0"
                      >
                        Delete
                      </SubmitButton>
                    </form>
                  </div>
                  {embedUrl ? (
                    <div className="aspect-video w-full max-w-md rounded-lg overflow-hidden bg-black">
                      <iframe src={embedUrl} allow="autoplay" allowFullScreen className="w-full h-full" />
                    </div>
                  ) : (
                    <p className="text-xs text-red-400">
                      This doesn&apos;t look like a Google Drive file link — students will see a
                      plain link instead of a player. Re-check the link.
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {lessons.length === 0 && (
          <p className="text-sm text-neutral-500">No lessons added yet.</p>
        )}

        <form action={addLesson} className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
          <input name="title" placeholder="Lesson title" required className={inputClass} />
          <input
            name="order"
            type="number"
            placeholder="Order (optional, e.g. 1)"
            className={inputClass}
          />
          <input
            name="videoUrl"
            placeholder="Google Drive share link"
            required
            className={`sm:col-span-2 ${inputClass}`}
          />
          <input
            name="description"
            placeholder="Short description (optional)"
            className={`sm:col-span-2 ${inputClass}`}
          />
          <input name="passcode" placeholder="Passcode (optional)" className={inputClass} />
          <SubmitButton className={`${buttonClass} sm:col-start-2`}>Add lesson</SubmitButton>
        </form>
      </section>
    </main>
  );
}
