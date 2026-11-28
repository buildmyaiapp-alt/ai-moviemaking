import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizePhone } from "@/lib/phone";
import { sendOtpWhatsapp } from "@/lib/whatsapp";

function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function POST(req: NextRequest) {
  const { phone } = await req.json();
  if (!phone) {
    return NextResponse.json({ error: "Phone number is required" }, { status: 400 });
  }

  const normalized = normalizePhone(phone);
  const student = await prisma.student.findUnique({ where: { phone: normalized } });

  if (!student) {
    // Don't reveal whether a number is enrolled.
    return NextResponse.json({
      ok: true,
      message: "If this number is enrolled, a code has been sent on WhatsApp.",
    });
  }

  const code = generateCode();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await prisma.otpCode.create({
    data: { studentId: student.id, code, expiresAt },
  });

  await sendOtpWhatsapp(normalized, code);

  return NextResponse.json({
    ok: true,
    message: "If this number is enrolled, a code has been sent on WhatsApp.",
  });
}
