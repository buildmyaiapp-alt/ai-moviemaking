"use client";

import { useState, useTransition } from "react";
import { generateLoginCode } from "./actions";

export function GenerateLoginCode({
  studentId,
  buttonClass,
}: {
  studentId: string;
  buttonClass: string;
}) {
  const [result, setResult] = useState<{ code: string; expiresAt: string } | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          setResult(null);
          startTransition(async () => {
            const r = await generateLoginCode(studentId);
            setResult(r);
          });
        }}
        className={`${buttonClass} disabled:opacity-60 disabled:cursor-not-allowed`}
      >
        {pending ? "Generating..." : "Generate login code"}
      </button>
      {result && (
        <p className="text-sm text-neutral-200">
          Code: <span className="font-mono text-lg text-yellow-400">{result.code}</span>{" "}
          <span className="text-neutral-400">
            (valid till {new Date(result.expiresAt).toLocaleTimeString("en-IN")}) — read this to
            the student over call/SMS if WhatsApp doesn't arrive.
          </span>
        </p>
      )}
    </div>
  );
}
