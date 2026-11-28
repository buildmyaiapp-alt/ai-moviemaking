"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

export async function createSession(formData: FormData) {
  await requireAdmin();
  const batchId = String(formData.get("batchId") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const scheduledAt = String(formData.get("scheduledAt") ?? "");
  const zoomLink = String(formData.get("zoomLink") ?? "");

  if (!batchId || !title || !scheduledAt) {
    throw new Error("Batch, title and date/time are required");
  }

  await prisma.session.create({
    data: {
      batchId,
      title,
      scheduledAt: new Date(scheduledAt),
      zoomLink: zoomLink || null,
    },
  });

  revalidatePath("/admin/sessions");
}

export async function updateSessionLinks(formData: FormData) {
  await requireAdmin();
  const sessionId = String(formData.get("sessionId"));
  const zoomLink = String(formData.get("zoomLink") ?? "");
  const recordingUrl = String(formData.get("recordingUrl") ?? "");
  const recordingPasscode = String(formData.get("recordingPasscode") ?? "");

  await prisma.session.update({
    where: { id: sessionId },
    data: {
      zoomLink: zoomLink || null,
      recordingUrl: recordingUrl || null,
      recordingPasscode: recordingPasscode || null,
    },
  });

  revalidatePath("/admin/sessions");
}
