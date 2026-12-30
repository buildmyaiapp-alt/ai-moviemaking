import crypto from "crypto";

// Razorpay Payment Links append these as query params to the callback_url once
// payment finishes, plus a signature so a server can confirm the redirect
// genuinely came from Razorpay and wasn't just typed into the address bar.
// https://razorpay.com/docs/payments/payment-links/verify-status/
export type PaymentLinkCallback = {
  payment_link_id: string;
  payment_link_reference_id: string;
  payment_link_status: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

export function verifyPaymentLinkSignature(params: PaymentLinkCallback): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) throw new Error("RAZORPAY_KEY_SECRET is not configured");

  const payload = [
    params.payment_link_id,
    params.payment_link_reference_id,
    params.payment_link_status,
    params.razorpay_payment_id,
  ].join("|");

  const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");

  // Constant-time compare so a mismatched guess can't be narrowed down by timing.
  const expectedBuf = Buffer.from(expected, "hex");
  const givenBuf = Buffer.from(params.razorpay_signature, "hex");
  if (expectedBuf.length !== givenBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, givenBuf);
}
