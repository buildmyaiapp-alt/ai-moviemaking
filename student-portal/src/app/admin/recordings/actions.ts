"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

export async function updateRecording(formData: FormData) {
  await requireAdmin();
  const sessionId = String(formData.get("sessionId"));
  const recordingUrl = String(formData.get("recordingUrl") ?? "");
  const recordingPasscode = String(formData.get("recordingPasscode") ?? "");

  await prisma.session.update({
    where: { id: sessionId },
    data: {
      recordingUrl: recordingUrl || null,
      recordingPasscode: recordingPasscode || null,
    },
  });

  revalidatePath("/admin/recordings");
}

export async function updatePrerequisite(formData: FormData) {
  await requireAdmin();
  const batchId = String(formData.get("batchId"));
  const prerequisiteUrl = String(formData.get("prerequisiteUrl") ?? "");
  const prerequisitePasscode = String(formData.get("prerequisitePasscode") ?? "");
  const prerequisiteInstructions = String(formData.get("prerequisiteInstructions") ?? "");

  await prisma.batch.update({
    where: { id: batchId },
    data: {
      prerequisiteUrl: prerequisiteUrl || null,
      prerequisitePasscode: prerequisitePasscode || null,
      prerequisiteInstructions: prerequisiteInstructions || null,
    },
  });

  revalidatePath("/admin/recordings");
}
