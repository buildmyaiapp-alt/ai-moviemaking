import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizePhone } from "@/lib/phone";
import { verifyPaymentLinkSignature } from "@/lib/razorpay";
import { sendStudentOtp } from "@/lib/send-otp";

// Called from the recorded-course landing page right after Razorpay redirects
// a buyer back with their payment details. Creates (or upgrades) their student
// account ONLY once the payment signature and status are verified server-side
// — a visitor can't just call this with made-up values to get free access.
export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    name,
    phone,
    payment_link_id,
    payment_link_reference_id,
    payment_link_status,
    razorpay_payment_id,
    razorpay_signature,
  } = body ?? {};

  if (!name || !phone) {
    return NextResponse.json({ ok: false, error: "Name and WhatsApp number are required" }, { status: 400 });
  }
  if (!payment_link_id || !razorpay_payment_id || !razorpay_signature) {
    return NextResponse.json({ ok: false, error: "Missing payment details" }, { status: 400 });
  }

  let verified: boolean;
  try {
    verified = verifyPaymentLinkSignature({
      payment_link_id,
      payment_link_reference_id: payment_link_reference_id ?? "",
      payment_link_status: payment_link_status ?? "",
      razorpay_payment_id,
      razorpay_signature,
    });
  } catch (err) {
    console.error("Payment verification misconfigured:", err);
    return NextResponse.json({ ok: false, error: "Payment verification is not configured" }, { status: 500 });
  }

  if (!verified) {
    return NextResponse.json({ ok: false, error: "Payment could not be verified" }, { status: 400 });
  }
  if (payment_link_status !== "paid") {
    return NextResponse.json({ ok: false, error: "Payment was not completed" }, { status: 400 });
  }

  const normalizedPhone = normalizePhone(String(phone));

  // Guard against replaying the same payment to grant access twice over.
  const existingByPayment = await prisma.student.findUnique({
    where: { recordedCoursePaymentId: razorpay_payment_id },
  });
  if (existingByPayment && existingByPayment.phone !== normalizedPhone) {
    return NextResponse.json(
      { ok: false, error: "This payment has already been used for a different account" },
      { status: 409 }
    );
  }

  const student = await prisma.student.upsert({
    where: { phone: normalizedPhone },
    update: {
      recordedCourseAccess: true,
      recordedCoursePaymentId: razorpay_payment_id,
      accessBlocked: false,
    },
    create: {
      name: String(name).trim(),
      phone: normalizedPhone,
      recordedCourseAccess: true,
      recordedCoursePaymentId: razorpay_payment_id,
      stage: "TOKEN_PAID",
    },
  });

  await sendStudentOtp(student);

  return NextResponse.json({ ok: true });
}
