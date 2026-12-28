import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import {
  updateQualification,
  markFullPayment,
  assignBatch,
  updateStage,
  addProgress,
  addCredential,
  deleteCredential,
  setAccessBlocked,
} from "./actions";
import { SubmitButton } from "@/components/submit-button";
import { GenerateLoginCode } from "./generate-login-code";

const STAGES = [
  "TOKEN_PAID",
  "QUALIFICATION_SCHEDULED",
  "QUALIFICATION_DONE",
  "FULL_PAID",
  "TRAINING",
  "COMPLETED",
  "DROPPED",
];

const inputClass =
  "border border-neutral-700 bg-neutral-950 text-neutral-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-400";
const buttonClass =
  "bg-yellow-400 text-black rounded-md px-3 py-2 text-sm font-medium hover:bg-yellow-300";

export default async function StudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const student = await prisma.student.findUnique({
    where: { id },
    include: {
      batch: true,
      progress: { orderBy: { createdAt: "desc" } },
      payments: true,
      credentials: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!student) notFound();

  const batches = await prisma.batch.findMany({ orderBy: { startDate: "desc" } });

  return (
    <main className="px-4 py-8 max-w-3xl mx-auto space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-yellow-400">{student.name}</h1>
          <p className="text-sm text-neutral-400">{student.phone}</p>
          {student.accessBlocked && (
            <p className="text-sm text-red-400 mt-1">Tool access blocked — can&apos;t log in</p>
          )}
        </div>
        <form action={setAccessBlocked}>
          <input type="hidden" name="studentId" value={student.id} />
          <input type="hidden" name="blocked" value={student.accessBlocked ? "false" : "true"} />
          <SubmitButton
            className={
              student.accessBlocked
                ? buttonClass
                : "bg-red-500/90 text-black rounded-md px-3 py-2 text-sm font-medium hover:bg-red-400"
            }
          >
            {student.accessBlocked ? "Restore access" : "Remove tool access"}
          </SubmitButton>
        </form>
      </div>

      <section className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-lg p-5 space-y-3">
        <h2 className="font-medium text-yellow-400">Login code</h2>
        <p className="text-sm text-neutral-400">
          If the student isn't receiving the WhatsApp OTP, generate a code here and read it to
          them directly.
        </p>
        <GenerateLoginCode studentId={student.id} buttonClass={buttonClass} />
      </section>

      <section className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-lg p-5 space-y-3">
        <h2 className="font-medium text-yellow-400">Stage</h2>
        <form action={updateStage} className="flex gap-2 items-center">
          <input type="hidden" name="studentId" value={student.id} />
          <select name="stage" defaultValue={student.stage} className={inputClass}>
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <SubmitButton className={buttonClass}>Update</SubmitButton>
        </form>
      </section>

      <section className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-lg p-5 space-y-3">
        <h2 className="font-medium text-yellow-400">Qualification call</h2>
        <p className="text-sm text-neutral-400">
          Current: {student.qualificationResult}
          {student.qualificationNotes && ` — ${student.qualificationNotes}`}
        </p>
        <form action={updateQualification} className="space-y-2">
          <input type="hidden" name="studentId" value={student.id} />
          <select
            name="qualificationResult"
            defaultValue={student.qualificationResult}
            className={inputClass}
          >
            <option value="PENDING">Pending</option>
            <option value="PASSED">Passed</option>
            <option value="FAILED">Failed</option>
          </select>
          <input
            name="qualificationNotes"
            placeholder="Call notes"
            defaultValue={student.qualificationNotes ?? ""}
            className={`w-full ${inputClass}`}
          />
          <SubmitButton className={buttonClass}>Save</SubmitButton>
        </form>
      </section>

      <section className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-lg p-5 space-y-3">
        <h2 className="font-medium text-yellow-400">Full payment</h2>
        <p className="text-sm text-neutral-400">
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
            className={`w-32 ${inputClass}`}
          />
          <input
            name="reference"
            placeholder="Razorpay/bank reference"
            className={inputClass}
          />
          <SubmitButton className={buttonClass}>Mark as paid</SubmitButton>
        </form>
      </section>

      <section className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-lg p-5 space-y-3">
        <h2 className="font-medium text-yellow-400">Batch assignment</h2>
        <form action={assignBatch} className="flex gap-2 items-center">
          <input type="hidden" name="studentId" value={student.id} />
          <select
            name="batchId"
            defaultValue={student.batchId ?? ""}
            className={inputClass}
          >
            <option value="">Unassigned</option>
            {batches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <SubmitButton className={buttonClass}>Assign</SubmitButton>
        </form>
      </section>

      <section className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-lg p-5 space-y-3">
        <h2 className="font-medium text-yellow-400">Credentials</h2>
        <p className="text-sm text-neutral-400">
          Logins you've set up for this student (e.g. their Hostinger email, Claude ID).
        </p>
        <form action={addCredential} className="space-y-2">
          <input type="hidden" name="studentId" value={student.id} />
          <div className="flex gap-2 flex-wrap">
            <input
              name="label"
              placeholder="e.g. Hostinger Email"
              required
              className={`w-48 ${inputClass}`}
            />
            <input
              name="identifier"
              placeholder="ID / email"
              required
              className={`flex-1 min-w-[160px] ${inputClass}`}
            />
            <input
              name="password"
              placeholder="Password (optional)"
              className={`w-48 ${inputClass}`}
            />
          </div>
          <input
            name="notes"
            placeholder="Notes (optional)"
            className={`w-full ${inputClass}`}
          />
          <SubmitButton className={buttonClass}>Add credential</SubmitButton>
        </form>

        <ul className="space-y-2 pt-2">
          {student.credentials.map((c) => (
            <li
              key={c.id}
              className="text-sm border border-neutral-800 rounded-md p-3 flex justify-between items-start gap-3"
            >
              <div>
                <p className="font-medium text-yellow-400">{c.label}</p>
                <p className="text-neutral-200">{c.identifier}</p>
                {c.password && (
                  <p className="text-neutral-400 font-mono">pass: {c.password}</p>
                )}
                {c.notes && <p className="text-neutral-500">{c.notes}</p>}
              </div>
              <form action={deleteCredential}>
                <input type="hidden" name="credentialId" value={c.id} />
                <input type="hidden" name="studentId" value={student.id} />
                <SubmitButton
                  pendingText="Deleting..."
                  className="text-xs text-red-400 hover:text-red-300 shrink-0"
                >
                  Delete
                </SubmitButton>
              </form>
            </li>
          ))}
          {student.credentials.length === 0 && (
            <p className="text-sm text-neutral-500">No credentials saved yet.</p>
          )}
        </ul>
      </section>

      <section className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-lg p-5 space-y-3">
        <h2 className="font-medium text-yellow-400">Progress</h2>
        <form action={addProgress} className="space-y-2">
          <input type="hidden" name="studentId" value={student.id} />
          <input
            name="title"
            placeholder="e.g. Week 1: App idea + UI"
            required
            className={`w-full ${inputClass}`}
          />
          <div className="flex gap-2">
            <input
              name="score"
              type="number"
              min={0}
              max={100}
              placeholder="Score (optional)"
              className={`w-40 ${inputClass}`}
            />
            <input
              name="notes"
              placeholder="Notes (optional)"
              className={`flex-1 ${inputClass}`}
            />
          </div>
          <SubmitButton className={buttonClass}>Add entry</SubmitButton>
        </form>

        <ul className="space-y-2 pt-2">
          {student.progress.map((p) => (
            <li
              key={p.id}
              className="text-sm border border-neutral-800 rounded-md p-3 flex justify-between"
            >
              <div>
                <p className="font-medium">{p.title}</p>
                {p.notes && <p className="text-neutral-400">{p.notes}</p>}
              </div>
              {p.score !== null && (
                <span className="text-xs bg-neutral-800 text-yellow-400 rounded-full px-2 py-1 h-fit">
                  {p.score}/100
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
