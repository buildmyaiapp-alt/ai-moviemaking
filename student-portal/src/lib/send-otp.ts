import { prisma } from "@/lib/prisma";
import { sendOtpWhatsapp } from "@/lib/whatsapp";
import type { Student } from "@prisma/client";

function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

// Creates and sends a fresh WhatsApp OTP for a student. Shared by the normal
// login flow and the recorded-course signup flow, which both need to get a
// code onto the student's phone right after their record is ready.
export async function sendStudentOtp(student: Student) {
  const code = generateCode();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  const otp = await prisma.otpCode.create({
    data: { studentId: student.id, code, expiresAt },
  });

  try {
    const result = await sendOtpWhatsapp(student.phone, code);
    await prisma.otpCode.update({
      where: { id: otp.id },
      data: { sendError: `OK: ${JSON.stringify(result)}` },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("WhatsApp OTP send failed:", message);
    await prisma.otpCode.update({ where: { id: otp.id }, data: { sendError: message } });
  }
}
