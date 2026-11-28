"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

export async function createBatch(formData: FormData) {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const startDate = String(formData.get("startDate") ?? "");
  const classDays = String(formData.get("classDays") ?? "").trim();
  const classTime = String(formData.get("classTime") ?? "").trim();
  const trainerId = String(formData.get("trainerId") ?? "");
  const whatsappGroupLink = String(formData.get("whatsappGroupLink") ?? "");

  if (!name || !startDate) throw new Error("Name and start date are required");

  const batch = await prisma.batch.create({
    data: {
      name,
      startDate: new Date(startDate),
      classDays,
      classTime,
      trainerId: trainerId || null,
      whatsappGroupLink: whatsappGroupLink || null,
    },
  });

  revalidatePath("/admin/batches");
  return batch.id;
}
