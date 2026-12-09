"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { TOTAL_CLASSES } from "@/lib/curriculum";

export async function createBatch(
  formData: FormData,
): Promise<{ error: string } | { batchId: string }> {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const startDate = String(formData.get("startDate") ?? "");
  const classDays = String(formData.get("classDays") ?? "").trim();
  const classTime = String(formData.get("classTime") ?? "").trim();
  const trainerId = String(formData.get("trainerId") ?? "");
  const whatsappGroupLink = String(formData.get("whatsappGroupLink") ?? "");

  if (!name || !startDate) return { error: "Name and start date are required" };

  try {
    const batch = await prisma.batch.create({
      data: {
        name,
        startDate: new Date(startDate),
        classDays,
        classTime,
        trainerId: trainerId || null,
        whatsappGroupLink: whatsappGroupLink || null,
        sessions: {
          create: Array.from({ length: TOTAL_CLASSES }, (_, i) => ({
            classNumber: i + 1,
            title: `Class ${i + 1}`,
          })),
        },
      },
    });
    revalidatePath("/admin/batches");
    return { batchId: batch.id };
  } catch {
    return { error: "Could not create batch. Please try again." };
  }
}
