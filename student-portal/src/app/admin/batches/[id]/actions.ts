"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

export async function updateBatch(formData: FormData) {
  await requireAdmin();
  const batchId = String(formData.get("batchId"));
  const name = String(formData.get("name") ?? "").trim();
  const startDate = String(formData.get("startDate") ?? "");
  const classDays = String(formData.get("classDays") ?? "").trim();
  const classTime = String(formData.get("classTime") ?? "").trim();
  const trainerId = String(formData.get("trainerId") ?? "");
  const whatsappGroupLink = String(formData.get("whatsappGroupLink") ?? "");

  if (!name || !startDate) throw new Error("Name and start date are required");

  await prisma.batch.update({
    where: { id: batchId },
    data: {
      name,
      startDate: new Date(startDate),
      classDays,
      classTime,
      trainerId: trainerId || null,
      whatsappGroupLink: whatsappGroupLink || null,
    },
  });

  revalidatePath(`/admin/batches/${batchId}`);
  revalidatePath("/admin/batches");
}

export async function updateSession(formData: FormData) {
  await requireAdmin();
  const sessionId = String(formData.get("sessionId"));
  const batchId = String(formData.get("batchId"));
  const title = String(formData.get("title") ?? "").trim();
  const scheduledAt = String(formData.get("scheduledAt") ?? "");
  const zoomLink = String(formData.get("zoomLink") ?? "");

  await prisma.session.update({
    where: { id: sessionId },
    data: {
      title: title || undefined,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
      zoomLink: zoomLink || null,
    },
  });

  revalidatePath(`/admin/batches/${batchId}`);
  revalidatePath("/admin/sessions");
}
