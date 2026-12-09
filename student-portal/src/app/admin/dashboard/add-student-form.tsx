"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { addStudent } from "./actions";
import { SubmitButton } from "@/components/submit-button";

export default function AddStudentForm() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    setError(null);
    try {
      const id = await addStudent(formData);
      formRef.current?.reset();
      setOpen(false);
      router.push(`/admin/students/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add student");
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="bg-yellow-400 text-black rounded-md px-4 py-2 text-sm font-medium hover:bg-yellow-300"
      >
        + Add student (token paid)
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
        <input
          name="name"
          required
          className="w-full border border-neutral-700 bg-neutral-950 text-neutral-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-400"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1 text-neutral-200">WhatsApp number</label>
        <input
          name="phone"
          required
          className="w-full border border-neutral-700 bg-neutral-950 text-neutral-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-400"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1 text-neutral-200">Token amount (₹)</label>
        <input
          name="tokenAmount"
          type="number"
          defaultValue={999}
          className="w-full border border-neutral-700 bg-neutral-950 text-neutral-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-400"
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
