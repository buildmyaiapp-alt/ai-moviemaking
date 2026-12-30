import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizePhone } from "@/lib/phone";
import { sendStudentOtp } from "@/lib/send-otp";

export async function POST(req: NextRequest) {
  const { phone } = await req.json();
  if (!phone) {
    return NextResponse.json({ error: "Phone number is required" }, { status: 400 });
  }

  const normalized = normalizePhone(phone);
  const student = await prisma.student.findUnique({ where: { phone: normalized } });

  if (!student || student.accessBlocked) {
    // Don't reveal whether a number is enrolled or blocked.
    return NextResponse.json({
      ok: true,
      message: "If this number is enrolled, a code has been sent on WhatsApp.",
    });
  }

  await sendStudentOtp(student);

  return NextResponse.json({
    ok: true,
    message: "If this number is enrolled, a code has been sent on WhatsApp.",
  });
}
