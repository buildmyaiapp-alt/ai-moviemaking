"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { normalizePhone } from "@/lib/phone";
import { requireAdmin } from "@/lib/require-admin";

export async function addStudent(formData: FormData) {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  const tokenAmount = Number(formData.get("tokenAmount") ?? 999);

  if (!name || !phone) throw new Error("Name and phone are required");

  let student;
  try {
    student = await prisma.student.create({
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
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new Error("A student with this WhatsApp number already exists.");
    }
    throw err;
  }

  revalidatePath("/admin/dashboard");
  return student.id;
}
