"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { normalizePhone } from "@/lib/phone";
import { requireAdmin } from "@/lib/require-admin";

export async function addStudent(
  formData: FormData,
): Promise<{ error: string } | { studentId: string }> {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  const tokenAmount = Number(formData.get("tokenAmount") ?? 999);

  if (!name || !phone) return { error: "Name and phone are required" };

  try {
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
    return { studentId: student.id };
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return { error: "A student with this WhatsApp number already exists." };
    }
    return { error: "Could not add student. Please try again." };
  }
}
