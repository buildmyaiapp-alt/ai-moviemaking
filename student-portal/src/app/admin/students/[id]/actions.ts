"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { sendOtpWhatsapp } from "@/lib/whatsapp";

function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function generateLoginCode(
  studentId: string,
): Promise<{ code: string; expiresAt: string }> {
  await requireAdmin();
  const student = await prisma.student.findUniqueOrThrow({ where: { id: studentId } });

  const code = generateCode();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
  const otp = await prisma.otpCode.create({
    data: { studentId: student.id, code, expiresAt },
  });

  try {
    const result = await sendOtpWhatsapp(student.phone, code);
    await prisma.otpCode.update({
      where: { id: otp.id },
      data: { sendError: `OK: ${JSON.stringify(result)}` },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await prisma.otpCode.update({ where: { id: otp.id }, data: { sendError: message } });
  }

  return { code, expiresAt: expiresAt.toISOString() };
}

export async function setAccessBlocked(formData: FormData) {
  await requireAdmin();
  const studentId = String(formData.get("studentId"));
  const blocked = String(formData.get("blocked")) === "true";

  await prisma.student.update({ where: { id: studentId }, data: { accessBlocked: blocked } });

  revalidatePath(`/admin/students/${studentId}`);
}

export async function updateQualification(formData: FormData) {
  await requireAdmin();
  const studentId = String(formData.get("studentId"));
  const result = String(formData.get("qualificationResult"));
  const notes = String(formData.get("qualificationNotes") ?? "");

  await prisma.student.update({
    where: { id: studentId },
    data: {
      qualificationResult: result,
      qualificationNotes: notes || null,
      qualificationCallAt: new Date(),
      stage: "QUALIFICATION_DONE",
    },
  });

  revalidatePath(`/admin/students/${studentId}`);
}

export async function markFullPayment(formData: FormData) {
  await requireAdmin();
  const studentId = String(formData.get("studentId"));
  const amount = Number(formData.get("fullAmount"));
  const reference = String(formData.get("reference") ?? "");

  await prisma.student.update({
    where: { id: studentId },
    data: {
      fullAmount: amount,
      fullPaidAt: new Date(),
      stage: "FULL_PAID",
      payments: {
        create: { amount, label: "Full Course", reference: reference || null },
      },
    },
  });

  revalidatePath(`/admin/students/${studentId}`);
}

export async function assignBatch(formData: FormData) {
  await requireAdmin();
  const studentId = String(formData.get("studentId"));
  const batchId = String(formData.get("batchId") || "");

  await prisma.student.update({
    where: { id: studentId },
    data: {
      batchId: batchId || null,
      stage: batchId ? "TRAINING" : undefined,
    },
  });

  revalidatePath(`/admin/students/${studentId}`);
}

export async function updateStage(formData: FormData) {
  await requireAdmin();
  const studentId = String(formData.get("studentId"));
  const stage = String(formData.get("stage"));

  await prisma.student.update({ where: { id: studentId }, data: { stage } });

  revalidatePath(`/admin/students/${studentId}`);
}

export async function addCredential(formData: FormData) {
  await requireAdmin();
  const studentId = String(formData.get("studentId"));
  const label = String(formData.get("label") ?? "").trim();
  const identifier = String(formData.get("identifier") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const notes = String(formData.get("notes") ?? "");

  if (!label || !identifier) throw new Error("Label and ID/email are required");

  await prisma.credential.create({
    data: {
      studentId,
      label,
      identifier,
      password: password || null,
      notes: notes || null,
    },
  });

  revalidatePath(`/admin/students/${studentId}`);
}

export async function deleteCredential(formData: FormData) {
  await requireAdmin();
  const credentialId = String(formData.get("credentialId"));
  const studentId = String(formData.get("studentId"));

  await prisma.credential.delete({ where: { id: credentialId } });

  revalidatePath(`/admin/students/${studentId}`);
}

export async function addProgress(formData: FormData) {
  const session = await requireAdmin();
  const studentId = String(formData.get("studentId"));
  const title = String(formData.get("title") ?? "").trim();
  const scoreRaw = formData.get("score");
  const notes = String(formData.get("notes") ?? "");

  if (!title) throw new Error("Title is required");

  await prisma.progress.create({
    data: {
      studentId,
      title,
      score: scoreRaw ? Number(scoreRaw) : null,
      notes: notes || null,
      recordedById: session.adminId,
    },
  });

  revalidatePath(`/admin/students/${studentId}`);
}
