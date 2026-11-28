import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import {
  updateQualification,
  markFullPayment,
  assignBatch,
  updateStage,
  addProgress,
} from "./actions";

const STAGES = [
  "TOKEN_PAID",
  "QUALIFICATION_SCHEDULED",
  "QUALIFICATION_DONE",
  "FULL_PAID",
  "TRAINING",
  "COMPLETED",
  "DROPPED",
];

export default async function StudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const student = await prisma.student.findUnique({
    where: { id },
    include: { batch: true, progress: { orderBy: { createdAt: "desc" } }, payments: true },
  });
  if (!student) notFound();

  const batches = await prisma.batch.findMany({ orderBy: { startDate: "desc" } });

  return (
    <main className="px-4 py-8 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{student.name}</h1>
        <p className="text-sm text-neutral-500">{student.phone}</p>
      </div>

      <section className="bg-white rounded-xl shadow p-5 space-y-3">
        <h2 className="font-medium">Stage</h2>
        <form action={updateStage} className="flex gap-2 items-center">
          <input type="hidden" name="studentId" value={student.id} />
          <select name="stage" defaultValue={student.stage} className="border rounded-md px-3 py-2 text-sm">
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button className="bg-black text-white rounded-md px-3 py-2 text-sm">Update</button>
        </form>
      </section>

      <section className="bg-white rounded-xl shadow p-5 space-y-3">
        <h2 className="font-medium">Qualification call</h2>
        <p className="text-sm text-neutral-500">
          Current: {student.qualificationResult}
          {student.qualificationNotes && ` — ${student.qualificationNotes}`}
        </p>
        <form action={updateQualification} className="space-y-2">
          <input type="hidden" name="studentId" value={student.id} />
          <select
            name="qualificationResult"
            defaultValue={student.qualificationResult}
            className="border rounded-md px-3 py-2 text-sm"
          >
            <option value="PENDING">Pending</option>
            <option value="PASSED">Passed</option>
            <option value="FAILED">Failed</option>
          </select>
          <input
            name="qualificationNotes"
            placeholder="Call notes"
            defaultValue={student.qualificationNotes ?? ""}
            className="w-full border rounded-md px-3 py-2 text-sm"
          />
          <button className="bg-black text-white rounded-md px-3 py-2 text-sm">Save</button>
        </form>
      </section>

      <section className="bg-white rounded-xl shadow p-5 space-y-3">
        <h2 className="font-medium">Full payment</h2>
        <p className="text-sm text-neutral-500">
          {student.fullPaidAt
            ? `Paid ₹${student.fullAmount} on ${student.fullPaidAt.toLocaleDateString("en-IN")}`
            : "Not paid yet"}
        </p>
        <form action={markFullPayment} className="flex gap-2 flex-wrap items-center">
          <input type="hidden" name="studentId" value={student.id} />
          <input
            name="fullAmount"
            type="number"
            placeholder="Amount (₹)"
            required
            className="border rounded-md px-3 py-2 text-sm w-32"
          />
          <input
            name="reference"
            placeholder="Razorpay/bank reference"
            className="border rounded-md px-3 py-2 text-sm"
          />
          <button className="bg-black text-white rounded-md px-3 py-2 text-sm">
            Mark as paid
          </button>
        </form>
      </section>

      <section className="bg-white rounded-xl shadow p-5 space-y-3">
        <h2 className="font-medium">Batch assignment</h2>
        <form action={assignBatch} className="flex gap-2 items-center">
          <input type="hidden" name="studentId" value={student.id} />
          <select
            name="batchId"
            defaultValue={student.batchId ?? ""}
            className="border rounded-md px-3 py-2 text-sm"
          >
            <option value="">Unassigned</option>
            {batches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <button className="bg-black text-white rounded-md px-3 py-2 text-sm">Assign</button>
        </form>
      </section>

      <section className="bg-white rounded-xl shadow p-5 space-y-3">
        <h2 className="font-medium">Progress</h2>
        <form action={addProgress} className="space-y-2">
          <input type="hidden" name="studentId" value={student.id} />
          <input
            name="title"
            placeholder="e.g. Week 1: App idea + UI"
            required
            className="w-full border rounded-md px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <input
              name="score"
              type="number"
              min={0}
              max={100}
              placeholder="Score (optional)"
              className="border rounded-md px-3 py-2 text-sm w-40"
            />
            <input
              name="notes"
              placeholder="Notes (optional)"
              className="flex-1 border rounded-md px-3 py-2 text-sm"
            />
          </div>
          <button className="bg-black text-white rounded-md px-3 py-2 text-sm">Add entry</button>
        </form>

        <ul className="space-y-2 pt-2">
          {student.progress.map((p) => (
            <li key={p.id} className="text-sm border rounded-md p-3 flex justify-between">
              <div>
                <p className="font-medium">{p.title}</p>
                {p.notes && <p className="text-neutral-500">{p.notes}</p>}
              </div>
              {p.score !== null && <span className="text-xs">{p.score}/100</span>}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
