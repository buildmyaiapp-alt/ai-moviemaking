"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createBatch } from "./actions";
import { SubmitButton } from "@/components/submit-button";

export default function NewBatchForm({
  trainers,
}: {
  trainers: { id: string; name: string }[];
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    setError(null);
    try {
      const id = await createBatch(formData);
      formRef.current?.reset();
      setOpen(false);
      router.push(`/admin/batches/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create batch");
    }
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="bg-yellow-400 text-black rounded-md px-4 py-2 text-sm font-medium hover:bg-yellow-300">
        + New batch
      </button>
    );
  }

  return (
    <form ref={formRef} action={handleSubmit} className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-3 max-w-md">
      <div>
        <label className="block text-sm font-medium mb-1 text-neutral-200">Batch name</label>
        <input name="name" required placeholder="15 Nov 2026 batch" className="w-full border border-neutral-700 bg-neutral-950 text-neutral-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-400" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1 text-neutral-200">Start date</label>
        <input name="startDate" type="date" required className="w-full border border-neutral-700 bg-neutral-950 text-neutral-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-400" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1 text-neutral-200">Class days</label>
        <input name="classDays" placeholder="Saturday, Sunday" className="w-full border border-neutral-700 bg-neutral-950 text-neutral-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-400" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1 text-neutral-200">Class time</label>
        <input name="classTime" placeholder="11:00 AM - 1:00 PM IST" className="w-full border border-neutral-700 bg-neutral-950 text-neutral-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-400" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1 text-neutral-200">Trainer</label>
        <select name="trainerId" className="w-full border border-neutral-700 bg-neutral-950 text-neutral-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-400">
          <option value="">Unassigned</option>
          {trainers.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1 text-neutral-200">WhatsApp group link</label>
        <input name="whatsappGroupLink" placeholder="https://chat.whatsapp.com/..." className="w-full border border-neutral-700 bg-neutral-950 text-neutral-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-400" />
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
      <div className="flex gap-2">
        <SubmitButton className="bg-yellow-400 text-black rounded-md px-4 py-2 text-sm font-medium hover:bg-yellow-300">
          Save
        </SubmitButton>
        <button type="button" onClick={() => setOpen(false)} className="text-sm text-neutral-400 hover:text-yellow-400">
          Cancel
        </button>
      </div>
    </form>
  );
}
