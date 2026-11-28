"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

export async function updateSession(formData: FormData) {
  await requireAdmin();
  const sessionId = String(formData.get("sessionId"));
  const batchId = String(formData.get("batchId"));
  const title = String(formData.get("title") ?? "").trim();
  const scheduledAt = String(formData.get("scheduledAt") ?? "");
  const zoomLink = String(formData.get("zoomLink") ?? "");
  const recordingUrl = String(formData.get("recordingUrl") ?? "");
  const recordingPasscode = String(formData.get("recordingPasscode") ?? "");

  await prisma.session.update({
    where: { id: sessionId },
    data: {
      title: title || undefined,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
      zoomLink: zoomLink || null,
      recordingUrl: recordingUrl || null,
      recordingPasscode: recordingPasscode || null,
    },
  });

  revalidatePath(`/admin/batches/${batchId}`);
  revalidatePath("/admin/sessions");
}
