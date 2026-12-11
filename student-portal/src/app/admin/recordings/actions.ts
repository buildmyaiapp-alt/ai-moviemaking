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

export async function updatePrerequisiteInstructions(formData: FormData) {
  await requireAdmin();
  const batchId = String(formData.get("batchId"));
  const prerequisiteInstructions = String(formData.get("prerequisiteInstructions") ?? "");

  await prisma.batch.update({
    where: { id: batchId },
    data: {
      prerequisiteInstructions: prerequisiteInstructions || null,
    },
  });

  revalidatePath("/admin/recordings");
}

export async function addPrerequisiteLink(formData: FormData) {
  await requireAdmin();
  const batchId = String(formData.get("batchId"));
  const title = String(formData.get("title") ?? "").trim();
  const url = String(formData.get("url") ?? "").trim();
  const passcode = String(formData.get("passcode") ?? "");

  if (!title || !url) throw new Error("Title and link are required");

  await prisma.prerequisiteLink.create({
    data: { batchId, title, url, passcode: passcode || null },
  });

  revalidatePath("/admin/recordings");
}

export async function deletePrerequisiteLink(formData: FormData) {
  await requireAdmin();
  const linkId = String(formData.get("linkId"));

  await prisma.prerequisiteLink.delete({ where: { id: linkId } });

  revalidatePath("/admin/recordings");
}
