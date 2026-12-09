"use client";

import { useState } from "react";
import { updateBatch } from "./actions";
import { SubmitButton } from "@/components/submit-button";

const inputClass =
  "w-full border border-neutral-700 bg-neutral-950 text-neutral-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-400";
const labelClass = "block text-sm font-medium mb-1 text-neutral-200";

export default function EditBatchForm({
  batch,
  trainers,
}: {
  batch: {
    id: string;
    name: string;
    startDate: Date;
    classDays: string;
    classTime: string;
    trainerId: string | null;
    whatsappGroupLink: string | null;
  };
  trainers: { id: string; name: string }[];
}) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="text-sm text-yellow-400 underline"
      >
        Edit batch details
      </button>
    );
  }

  return (
    <form
      action={async (formData) => {
        await updateBatch(formData);
        setOpen(false);
      }}
      className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-3 max-w-md"
    >
      <input type="hidden" name="batchId" value={batch.id} />
      <div>
        <label className={labelClass}>Batch name</label>
        <input name="name" required defaultValue={batch.name} className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Start date</label>
        <input
          name="startDate"
          type="date"
          required
          defaultValue={batch.startDate.toISOString().slice(0, 10)}
          className={inputClass}
        />
      </div>
      <div>
        <label className={labelClass}>Class days</label>
        <input name="classDays" defaultValue={batch.classDays} className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Class time</label>
        <input name="classTime" defaultValue={batch.classTime} className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Trainer</label>
        <select name="trainerId" defaultValue={batch.trainerId ?? ""} className={inputClass}>
          <option value="">Unassigned</option>
          {trainers.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelClass}>WhatsApp group link</label>
        <input
          name="whatsappGroupLink"
          defaultValue={batch.whatsappGroupLink ?? ""}
          className={inputClass}
        />
      </div>
      <div className="flex gap-2">
        <SubmitButton className="bg-yellow-400 text-black rounded-md px-4 py-2 text-sm font-medium hover:bg-yellow-300">
          Save
        </SubmitButton>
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
