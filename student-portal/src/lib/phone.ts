// Normalizes Indian phone numbers to WhatsApp's E.164-without-plus format
// (e.g. "9876543210" or "+91 98765 43210" -> "919876543210").
export function normalizePhone(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  return digits;
}
