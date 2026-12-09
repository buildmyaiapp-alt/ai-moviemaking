"use client";

import { useRef, useState } from "react";
import { addTrainer } from "./actions";
import { SubmitButton } from "@/components/submit-button";

const inputClass =
  "border border-neutral-700 bg-neutral-950 text-neutral-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-400";

export default function AddTrainerForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    setError(null);
    try {
      await addTrainer(formData);
      formRef.current?.reset();
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add trainer");
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="bg-yellow-400 text-black rounded-md px-4 py-2 text-sm font-medium hover:bg-yellow-300"
      >
        + Add trainer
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
        <label className="block text-sm font-medium mb-1 text-neutral-200">Name</label>
        <input name="name" required className={`w-full ${inputClass}`} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1 text-neutral-200">Email</label>
        <input name="email" type="email" required className={`w-full ${inputClass}`} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1 text-neutral-200">Password</label>
        <input
          name="password"
          type="password"
          required
          minLength={8}
          placeholder="At least 8 characters"
          className={`w-full ${inputClass}`}
        />
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
      <div className="flex gap-2 items-center">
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
