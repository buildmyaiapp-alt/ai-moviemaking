"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();

  const paymentLinkId = params.get("razorpay_payment_link_id") ?? "";
  const paymentLinkRefId = params.get("razorpay_payment_link_reference_id") ?? "";
  const paymentLinkStatus = params.get("razorpay_payment_link_status") ?? "";
  const paymentId = params.get("razorpay_payment_id") ?? "";
  const signature = params.get("razorpay_signature") ?? "";

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const missingPaymentInfo = !paymentLinkId || !paymentId || !signature;
  const notPaid = paymentLinkStatus !== "" && paymentLinkStatus !== "paid";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/recorded-course/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          payment_link_id: paymentLinkId,
          payment_link_reference_id: paymentLinkRefId,
          payment_link_status: paymentLinkStatus,
          razorpay_payment_id: paymentId,
          razorpay_signature: signature,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error ?? "Something went wrong");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-black px-4">
      <div className="w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-xl shadow-lg p-6">
        <h1 className="text-xl font-semibold mb-1 text-yellow-400">Create Your Account</h1>
        <p className="text-sm text-neutral-400 mb-6">
          Payment received — set up your account to start watching the recorded course.
        </p>

        {missingPaymentInfo || notPaid ? (
          <p className="text-sm text-red-400">
            We couldn&apos;t confirm a completed payment for this link. If you just paid, please
            use the link from your payment confirmation page.
          </p>
        ) : done ? (
          <div className="space-y-4">
            <p className="text-sm text-green-400">
              Account ready! We&apos;ve sent a login code to your WhatsApp.
            </p>
            <button
              type="button"
              onClick={() => router.push("/login")}
              className="w-full bg-yellow-400 text-black rounded-md py-2 text-sm font-medium hover:bg-yellow-300"
            >
              Go to login
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-neutral-200">Your name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                className="w-full border border-neutral-700 bg-neutral-950 text-neutral-100 placeholder-neutral-500 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-neutral-200">WhatsApp number</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="98765 43210"
                className="w-full border border-neutral-700 bg-neutral-950 text-neutral-100 placeholder-neutral-500 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-400"
              />
              <p className="text-xs text-neutral-500 mt-1">
                You&apos;ll log in with this number every time, so use one you check.
              </p>
            </div>
            {error && <p className="text-sm text-red-400">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-yellow-400 text-black rounded-md py-2 text-sm font-medium hover:bg-yellow-300 disabled:opacity-50"
            >
              {loading ? "Creating account..." : "Create account & get access"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
