import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { SITE } from "@/lib/constants";

const bodySchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().max(200),
  phone: z.string().max(40).optional().or(z.literal("")),
  location: z.string().min(2).max(200),
  budget: z.string().max(80).optional().or(z.literal("")),
  message: z.string().min(10).max(4000),
  honeypot: z.string().max(0).optional(), // must be empty
});

export async function POST(req: Request) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check the fields and try again.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;

  // Honeypot — silently succeed but don't send
  if (data.honeypot) {
    return NextResponse.json({ ok: true });
  }

  // No email service wired yet — don't fail the visitor. Tell the client
  // it wasn't delivered server-side so it can fall back to a prefilled
  // mailto, and the enquiry still reaches the studio inbox.
  if (!process.env.RESEND_API_KEY) {
    console.warn("[contact] RESEND_API_KEY not configured — using mailto fallback.");
    return NextResponse.json({ ok: true, delivered: false });
  }

  const to = process.env.CONTACT_TO_EMAIL ?? SITE.leadInbox;
  // Until a domain is verified in Resend, you can only send from their test
  // sender. Override with CONTACT_FROM_EMAIL once interiorscape.ae is verified.
  const from = process.env.CONTACT_FROM_EMAIL ?? `onboarding@resend.dev`;

  // Instantiate lazily so build doesn't fail when env is unset.
  const resend = new Resend(process.env.RESEND_API_KEY);

  try {
    const { data: sent, error } = await resend.emails.send({
      from: `InteriorScape Studio <${from}>`,
      to: [to],
      replyTo: data.email,
      subject: `New enquiry: ${data.name} (${data.location})`,
      html: htmlBody(data),
      text: textBody(data),
    });

    // Resend returns errors in `error` rather than throwing.
    if (error) {
      console.error("[contact] resend rejected:", error);
      return NextResponse.json(
        { error: error.message || "The email service rejected the message." },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true, delivered: true, id: sent?.id });
  } catch (err) {
    console.error("[contact] send failed:", err);
    return NextResponse.json(
      { error: "Could not reach the studio mailbox. Please try again or email us directly." },
      { status: 502 }
    );
  }
}

function htmlBody(d: z.infer<typeof bodySchema>) {
  const escape = (s: string) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  return `
    <div style="font-family:Georgia,serif;line-height:1.5;color:#0B0B0B;max-width:560px">
      <p style="text-transform:uppercase;letter-spacing:0.18em;font-size:11px;color:#C4973A;font-family:Helvetica,sans-serif">
        New enquiry · interiorscape.ae
      </p>
      <h1 style="font-size:24px;margin:8px 0 24px 0;color:#1E3A5F">${escape(d.name)}</h1>

      <table cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%;font-family:Helvetica,sans-serif;font-size:14px">
        <tr><td style="color:#888;width:120px">Email</td><td><a href="mailto:${escape(d.email)}">${escape(d.email)}</a></td></tr>
        ${d.phone ? `<tr><td style="color:#888">Phone</td><td><a href="tel:${escape(d.phone)}">${escape(d.phone)}</a></td></tr>` : ""}
        <tr><td style="color:#888">Location</td><td>${escape(d.location)}</td></tr>
        ${d.budget ? `<tr><td style="color:#888">Budget</td><td>${escape(d.budget)}</td></tr>` : ""}
      </table>

      <hr style="border:none;border-top:1px solid #EDE7DC;margin:24px 0" />

      <p style="text-transform:uppercase;letter-spacing:0.18em;font-size:11px;color:#888;font-family:Helvetica,sans-serif">
        Message
      </p>
      <p style="white-space:pre-wrap;font-size:15px">${escape(d.message)}</p>
    </div>
  `;
}

function textBody(d: z.infer<typeof bodySchema>) {
  return [
    `New enquiry · interiorscape.ae`,
    ``,
    `Name:     ${d.name}`,
    `Email:    ${d.email}`,
    d.phone ? `Phone:    ${d.phone}` : "",
    `Location: ${d.location}`,
    d.budget ? `Budget:   ${d.budget}` : "",
    ``,
    `Message:`,
    d.message,
  ]
    .filter(Boolean)
    .join("\n");
}
