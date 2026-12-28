import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizePhone } from "@/lib/phone";
import { createStudentSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { phone, code } = await req.json();
  if (!phone || !code) {
    return NextResponse.json({ error: "Phone and code are required" }, { status: 400 });
  }

  const normalized = normalizePhone(phone);
  const student = await prisma.student.findUnique({ where: { phone: normalized } });
  if (!student || student.accessBlocked) {
    return NextResponse.json({ error: "Invalid phone or code" }, { status: 401 });
  }

  const otp = await prisma.otpCode.findFirst({
    where: { studentId: student.id, code, consumedAt: null },
    orderBy: { createdAt: "desc" },
  });

  if (!otp || otp.expiresAt < new Date()) {
    return NextResponse.json({ error: "Invalid or expired code" }, { status: 401 });
  }

  await prisma.otpCode.update({
    where: { id: otp.id },
    data: { consumedAt: new Date() },
  });

  await createStudentSession(student.id);

  return NextResponse.json({ ok: true });
}
