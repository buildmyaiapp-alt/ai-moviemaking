"use client";

import { useState, useTransition } from "react";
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
  const [, startTransition] = useTransition();

  function handleClick() {
    const next = NEXT[status === null ? "null" : status];
    setStatus(next);
    startTransition(() => {
      setAttendance(studentId, sessionId, next);
    });
  }

  const key = status === null ? "null" : status;

  return (
    <button
      type="button"
      onClick={handleClick}
      title="Click to cycle: not marked → present → absent"
      className={`w-8 h-8 rounded-md text-xs font-semibold flex items-center justify-center transition-colors ${STYLES[key]}`}
    >
      {LABELS[key]}
    </button>
  );
}
