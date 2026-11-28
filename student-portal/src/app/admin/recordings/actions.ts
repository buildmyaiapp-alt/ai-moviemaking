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
