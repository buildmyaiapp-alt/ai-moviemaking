"use client";

import { useRef, useState } from "react";
import { createSession } from "./actions";

const inputClass =
  "border border-neutral-700 bg-neutral-950 text-neutral-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-400";

export default function NewSessionForm({
  batches,
}: {
  batches: { id: string; name: string }[];
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    setError(null);
    try {
      await createSession(formData);
      formRef.current?.reset();
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add session");
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="bg-yellow-400 text-black rounded-md px-4 py-2 text-sm font-medium hover:bg-yellow-300"
      >
        + Add session
      </button>
    );
  }

  return (
    <form
      ref={formRef}
      action={handleSubmit}
      className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-3 max-w-md"
    >
      <div>
        <label className="block text-sm font-medium mb-1 text-neutral-200">Batch</label>
        <select name="batchId" required className={`w-full ${inputClass}`}>
          <option value="">Select a batch</option>
          {batches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1 text-neutral-200">Title</label>
        <input
          name="title"
          required
          placeholder="e.g. Session 3: Building the UI"
          className={`w-full ${inputClass}`}
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1 text-neutral-200">Date & time</label>
        <input name="scheduledAt" type="datetime-local" required className={`w-full ${inputClass}`} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1 text-neutral-200">Zoom join link</label>
        <input name="zoomLink" placeholder="https://zoom.us/j/..." className={`w-full ${inputClass}`} />
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
      <div className="flex gap-2 items-center">
        <button
          type="submit"
          className="bg-yellow-400 text-black rounded-md px-4 py-2 text-sm font-medium hover:bg-yellow-300"
        >
          Save
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-sm text-neutral-400 hover:text-yellow-400"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
