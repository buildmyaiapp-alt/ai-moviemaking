"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

export async function addLesson(formData: FormData) {
  await requireAdmin();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const videoUrl = String(formData.get("videoUrl") ?? "").trim();
  const passcode = String(formData.get("passcode") ?? "").trim();
  const orderRaw = formData.get("order");

  if (!title || !videoUrl) throw new Error("Title and video link are required");

  const last = await prisma.courseLesson.findFirst({ orderBy: { order: "desc" } });
  const order = orderRaw && String(orderRaw).trim() ? Number(orderRaw) : (last?.order ?? 0) + 1;

  await prisma.courseLesson.create({
    data: {
      title,
      description: description || null,
      videoUrl,
      passcode: passcode || null,
      order,
    },
  });

  revalidatePath("/admin/course");
  revalidatePath("/dashboard");
}

export async function deleteLesson(formData: FormData) {
  await requireAdmin();
  const lessonId = String(formData.get("lessonId"));

  await prisma.courseLesson.delete({ where: { id: lessonId } });

  revalidatePath("/admin/course");
  revalidatePath("/dashboard");
}
