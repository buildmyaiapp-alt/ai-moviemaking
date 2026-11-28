"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

export async function addSession(formData: FormData) {
  await requireAdmin();
  const batchId = String(formData.get("batchId"));
  const title = String(formData.get("title") ?? "").trim();
  const scheduledAt = String(formData.get("scheduledAt") ?? "");
  const zoomLink = String(formData.get("zoomLink") ?? "");

  if (!title || !scheduledAt) throw new Error("Title and date/time are required");

  await prisma.session.create({
    data: {
      batchId,
      title,
      scheduledAt: new Date(scheduledAt),
      zoomLink: zoomLink || null,
    },
  });

  revalidatePath(`/admin/batches/${batchId}`);
}

export async function addRecording(formData: FormData) {
  await requireAdmin();
  const sessionId = String(formData.get("sessionId"));
  const batchId = String(formData.get("batchId"));
  const recordingUrl = String(formData.get("recordingUrl") ?? "");
  const recordingPasscode = String(formData.get("recordingPasscode") ?? "");

  await prisma.session.update({
    where: { id: sessionId },
    data: {
      recordingUrl: recordingUrl || null,
      recordingPasscode: recordingPasscode || null,
    },
  });

  revalidatePath(`/admin/batches/${batchId}`);
}
