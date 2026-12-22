"use client";

import { useState } from "react";
import { PlayCircle, X, Layers } from "lucide-react";

type Lesson = {
  id: string;
  order: number;
  title: string;
  description: string | null;
  passcode: string | null;
  embedUrl: string | null;
  thumbnailUrl: string | null;
  rawUrl: string;
};

export default function CourseGrid({ items }: { items: Lesson[] }) {
  const [active, setActive] = useState<Lesson | null>(null);

  if (items.length === 0) {
    return (
      <p className="text-sm text-neutral-400">
        No lessons added yet. Your trainer will add them here soon.
      </p>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((lesson) => (
          <button
            key={lesson.id}
            type="button"
            onClick={() => setActive(lesson)}
            className="text-left bg-neutral-900 border border-neutral-800 hover:border-yellow-400/40 rounded-xl overflow-hidden flex flex-col"
          >
            <div className="aspect-video w-full bg-black relative flex items-center justify-center">
              {lesson.thumbnailUrl ? (
                // Google Drive thumbnails — plain <img> avoids next/image's
                // remote-domain allowlist for a one-off external host.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={lesson.thumbnailUrl}
                  alt={lesson.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Layers className="text-neutral-700" size={32} />
              )}
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                <PlayCircle className="text-white drop-shadow" size={40} />
              </div>
            </div>
            <div className="p-3">
              <p className="text-sm font-medium truncate">
                {lesson.order}. {lesson.title}
              </p>
              {lesson.description && (
                <p className="text-xs text-neutral-400 mt-1 line-clamp-2">{lesson.description}</p>
              )}
            </div>
          </button>
        ))}
      </div>

      {active && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setActive(null)}
        >
          <div
            className="w-full max-w-3xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-medium">
                {active.order}. {active.title}
              </h2>
              <button
                type="button"
                onClick={() => setActive(null)}
                className="text-neutral-400 hover:text-white shrink-0"
                aria-label="Close"
              >
                <X size={22} />
              </button>
            </div>

            {active.embedUrl ? (
              <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-black">
                <iframe
                  src={active.embedUrl}
                  allow="autoplay; fullscreen"
                  allowFullScreen
                  className="w-full h-full"
                />
                {/* Blocks clicks on Drive's own "open in new window" icon, which
                    leads to a page with a download option. The player's own
                    fullscreen control sits lower and is unaffected. */}
                <div className="absolute top-0 right-0 w-14 h-10" />
              </div>
            ) : (
              <a
                href={active.rawUrl}
                target="_blank"
                className="text-yellow-400 underline text-sm inline-flex items-center gap-1"
              >
                <PlayCircle size={14} /> Watch
              </a>
            )}

            {active.description && (
              <p className="text-sm text-neutral-300">{active.description}</p>
            )}
            {active.passcode && (
              <p className="text-xs text-neutral-400">Passcode: {active.passcode}</p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
