"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { normalizePhone } from "@/lib/phone";
import { requireAdmin } from "@/lib/require-admin";

export async function addStudent(formData: FormData) {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  const tokenAmount = Number(formData.get("tokenAmount") ?? 999);

  if (!name || !phone) throw new Error("Name and phone are required");

  const student = await prisma.student.create({
    data: {
      name,
      phone,
      tokenAmount,
      tokenPaidAt: new Date(),
      stage: "TOKEN_PAID",
      payments: {
        create: { amount: tokenAmount, label: "Token" },
      },
    },
  });

  revalidatePath("/admin/dashboard");
  return student.id;
}
