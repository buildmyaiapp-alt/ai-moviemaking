// Sends the OTP login code via the same Meta WhatsApp Cloud API already used
// by the WhatsApp hub Apps Script. Requires a Meta-approved "utility"
// template with a single {{1}} variable (the code) — see WHATSAPP_OTP_TEMPLATE
// in .env.

export async function sendOtpWhatsapp(phone: string, code: string) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const version = process.env.WHATSAPP_GRAPH_API_VERSION ?? "v21.0";
  const template = process.env.WHATSAPP_OTP_TEMPLATE ?? "otp_login";
  const templateLanguage = process.env.WHATSAPP_OTP_TEMPLATE_LANGUAGE ?? "en";

  if (!token || !phoneNumberId) {
    // Local/dev fallback so the flow is testable before WhatsApp creds exist.
    console.log(`[dev OTP] WhatsApp creds missing — code for ${phone} is ${code}`);
    return { ok: true, dev: true };
  }

  const url = `https://graph.facebook.com/${version}/${phoneNumberId}/messages`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: phone,
      type: "template",
      template: {
        name: template,
        language: { code: templateLanguage },
        components: [
          {
            type: "body",
            parameters: [{ type: "text", text: code }],
          },
          {
            type: "button",
            sub_type: "url",
            index: "0",
            parameters: [{ type: "text", text: code }],
          },
        ],
      },
    }),
  });

  const body = await res.text();

  if (!res.ok) {
    throw new Error(`WhatsApp send failed (${res.status}): ${body}`);
  }

  return { ok: true, dev: false, response: body };
}
