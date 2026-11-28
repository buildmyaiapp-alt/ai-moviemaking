"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { addStudent } from "./actions";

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
        className="bg-black text-white rounded-md px-4 py-2 text-sm"
      >
        + Add student (token paid)
      </button>
    );
  }

  return (
    <form
      ref={formRef}
      action={handleSubmit}
      className="bg-white border rounded-xl p-4 space-y-3 max-w-md"
    >
      <div>
        <label className="block text-sm font-medium mb-1">Name</label>
        <input name="name" required className="w-full border rounded-md px-3 py-2 text-sm" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">WhatsApp number</label>
        <input name="phone" required className="w-full border rounded-md px-3 py-2 text-sm" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Token amount (₹)</label>
        <input
          name="tokenAmount"
          type="number"
          defaultValue={999}
          className="w-full border rounded-md px-3 py-2 text-sm"
        />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" className="bg-black text-white rounded-md px-4 py-2 text-sm">
          Save
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-sm text-neutral-500"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
