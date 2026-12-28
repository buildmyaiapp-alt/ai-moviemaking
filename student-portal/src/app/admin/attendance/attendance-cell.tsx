"use client";

import { useState } from "react";
import { setAttendance } from "./actions";

type Status = "PRESENT" | "ABSENT" | null;

const NEXT: Record<string, Status> = {
  null: "PRESENT",
  PRESENT: "ABSENT",
  ABSENT: null,
};

const STYLES: Record<string, string> = {
  null: "bg-neutral-800 text-neutral-400 hover:bg-neutral-700",
  PRESENT: "bg-green-500/20 text-green-400 border border-green-500/40",
  ABSENT: "bg-red-500/20 text-red-400 border border-red-500/40",
};

const LABELS: Record<string, string> = {
  null: "—",
  PRESENT: "P",
  ABSENT: "A",
};

// A write to the database can fail transiently (e.g. a dropped connection).
// Retry a couple of times before telling the admin it didn't save — a single
// blip shouldn't require them to notice and re-click.
async function saveWithRetry(studentId: string, sessionId: string, next: Status) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const result = await setAttendance(studentId, sessionId, next);
    if (result.ok) return true;
    if (attempt < 2) await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
  }
  return false;
}

export default function AttendanceCell({
  studentId,
  sessionId,
  initialStatus,
}: {
  studentId: string;
  sessionId: string;
  initialStatus: Status;
}) {
  const [status, setStatus] = useState<Status>(initialStatus);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  function handleClick() {
    if (saving) return;
    const previous = status;
    const next = NEXT[status === null ? "null" : status];
    setStatus(next);
    setFailed(false);
    setSaving(true);

    saveWithRetry(studentId, sessionId, next).then((ok) => {
      setSaving(false);
      if (!ok) {
        // Roll back — it never reached the database, so the screen must not
        // keep showing it as marked.
        setStatus(previous);
        setFailed(true);
      }
    });
  }

  const key = status === null ? "null" : status;

  return (
    <button
      type="button"
      onClick={handleClick}
      title={
        failed
          ? "Didn't save — check your connection and click again"
          : "Click to cycle: not marked → present → absent"
      }
      className={`w-8 h-8 rounded-md text-xs font-semibold flex items-center justify-center transition-colors ${
        failed ? "bg-red-500/40 text-white border border-red-400 animate-pulse" : STYLES[key]
      } ${saving ? "opacity-60" : ""}`}
    >
      {failed ? "!" : LABELS[key]}
    </button>
  );
}
