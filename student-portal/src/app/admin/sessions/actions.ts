"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

export async function updateSession(formData: FormData) {
  await requireAdmin();
  const sessionId = String(formData.get("sessionId"));
  const title = String(formData.get("title") ?? "").trim();
  const scheduledDate = String(formData.get("scheduledDate") ?? "");
  const scheduledTime = String(formData.get("scheduledTime") ?? "");
  const zoomLink = String(formData.get("zoomLink") ?? "");

  await prisma.session.update({
    where: { id: sessionId },
    data: {
      title: title || undefined,
      scheduledAt: scheduledDate ? new Date(`${scheduledDate}T${scheduledTime || "00:00"}`) : null,
      zoomLink: zoomLink || null,
    },
  });

  revalidatePath("/admin/sessions");
  revalidatePath("/admin/batches");
}
