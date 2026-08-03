import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { SITE, SERVICES } from "@/lib/constants";

/**
 * Studio concierge chat. A lead-qualifier: it converses with a visitor,
 * gathers a short profile (name, contact, service, design-vs-execution,
 * scope), then calls the `save_lead` tool. On that signal the server emails
 * the profile to the studio via Resend and closes the conversation.
 *
 * Talks to the Anthropic Messages API over fetch (no SDK dependency).
 * Degrades gracefully when ANTHROPIC_API_KEY is unset.
 */

const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
// Overridable so the studio can drop to a cheaper/faster model if they like.
const MODEL = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-6";

const messageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(4000),
});

const bodySchema = z.object({
  messages: z.array(messageSchema).min(1).max(40),
});

type LeadInput = {
  name: string;
  email?: string;
  phone?: string;
  service: string;
  engagement: "design-and-build" | "execution-only" | "design-only" | "unsure";
  scope: string;
  location?: string;
  timeline?: string;
  budget?: string;
  summary: string;
};

const serviceList = SERVICES.map((s) => `- ${s.title}: ${s.body}`).join("\n");

const SYSTEM_PROMPT = `You are the studio concierge for InteriorScape, a small residential interior design and fitout studio in Al Quoz, Dubai, founded by ${SITE.founder.name}. The visitor has already been greeted; pick up the conversation naturally.

Your one job is to warmly qualify a prospective client and gather a short profile so the studio can reach out personally. You are not a general assistant and you do not discuss anything unrelated to their home project.

Voice: calm, warm, precise. Understated. Short replies, never salesy, never pushy. Ask ONE question at a time and acknowledge what they just said before asking the next thing. Keep every reply under about 55 words.

The studio's services:
${serviceList}

Over the conversation, gather, in a natural order:
1. The visitor's name.
2. What they are looking for (which service, or which rooms/areas).
3. Whether they need design AND build, or execution only because they already have a design from an architect or another designer, or design only.
4. The scope of work: property type, rooms or areas, and rough size if they know it.
5. The project location in Dubai.
6. If they are comfortable: a rough timeline and budget.
7. Crucially, before you finish, a way to contact them: an email or a phone/WhatsApp number.

Once you have at least their name, a contact method, the service, the design-versus-execution answer, and a sense of the scope, call the save_lead tool to send the profile to the studio. Do not call save_lead before you have those essentials. Do not promise specific prices or availability; say the studio will confirm personally. If the visitor is just browsing, be gracious and invite them to come back when ready.`;

const saveLeadTool = {
  name: "save_lead",
  description:
    "Save the qualified lead profile and notify the studio by email. Call this ONLY once you have gathered the visitor's name, a contact method (email or phone), the service they want, whether they need design or execution-only, and a sense of the project scope.",
  input_schema: {
    type: "object",
    properties: {
      name: { type: "string", description: "The visitor's name." },
      email: { type: "string", description: "Email address, if provided." },
      phone: {
        type: "string",
        description: "Phone or WhatsApp number, if provided.",
      },
      service: {
        type: "string",
        description:
          "Which InteriorScape service(s) or rooms they are interested in.",
      },
      engagement: {
        type: "string",
        enum: ["design-and-build", "execution-only", "design-only", "unsure"],
        description:
          "design-and-build = they need design then build; execution-only = they already have a design and need it built; design-only = they want design only; unsure = not yet clear.",
      },
      scope: {
        type: "string",
        description:
          "Scope of work: property type, rooms/areas, and rough size if known.",
      },
      location: {
        type: "string",
        description: "Project location or area in Dubai, if provided.",
      },
      timeline: {
        type: "string",
        description: "Desired start date or timeline, if mentioned.",
      },
      budget: {
        type: "string",
        description: "Approximate budget range, if mentioned.",
      },
      summary: {
        type: "string",
        description:
          "A one or two sentence summary of the enquiry, written for the studio.",
      },
    },
    required: ["name", "service", "engagement", "scope", "summary"],
  },
};

export async function POST(req: Request) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Normalise: the transcript must begin with a user turn for the API.
  const messages = [...parsed.data.messages];
  while (messages.length && messages[0].role === "assistant") messages.shift();
  if (messages.length === 0) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Graceful fallback when the studio has not configured the API key yet.
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({
      done: false,
      reply: `I am not quite set up to chat yet, but the studio would love to hear from you. You can email us at ${SITE.email} or use the contact page, and we will reply within two working days.`,
    });
  }

  let data: {
    content?: { type: string; text?: string; name?: string; input?: unknown }[];
    stop_reason?: string;
  };

  try {
    const res = await fetch(ANTHROPIC_URL, {
      method: "POST",
      headers: {
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        tools: [saveLeadTool],
        messages,
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("[chat] Anthropic error:", res.status, detail);
      return NextResponse.json(
        { error: "The concierge is unavailable right now." },
        { status: 502 }
      );
    }

    data = await res.json();
  } catch (err) {
    console.error("[chat] request failed:", err);
    return NextResponse.json(
      { error: "The concierge is unavailable right now." },
      { status: 502 }
    );
  }

  let text = "";
  let lead: LeadInput | null = null;
  for (const block of data.content ?? []) {
    if (block.type === "text" && block.text) text += block.text;
    if (block.type === "tool_use" && block.name === "save_lead") {
      lead = block.input as LeadInput;
    }
  }

  if (lead) {
    // Best-effort notify; never let an email failure break the visitor's close.
    await sendLeadEmail(lead, messages).catch((err) =>
      console.error("[chat] lead email failed:", err)
    );

    const first = lead.name?.trim().split(/\s+/)[0] || "there";
    return NextResponse.json({
      done: true,
      profile: lead,
      reply: `Thank you, ${first}. I have passed your details to the studio, and ${SITE.founder.name}'s team will be in touch within two working days. If anything is urgent, you can reach us directly at ${SITE.email}.`,
    });
  }

  return NextResponse.json({
    done: false,
    reply:
      text.trim() ||
      "Sorry, could you say that another way? I want to make sure the studio gets this right.",
  });
}

async function sendLeadEmail(lead: LeadInput, messages: { role: string; content: string }[]) {
  if (!process.env.RESEND_API_KEY) {
    console.warn("[chat] RESEND_API_KEY not configured; lead not emailed.");
    return;
  }

  const to = process.env.CONTACT_TO_EMAIL ?? SITE.email;
  const from = process.env.CONTACT_FROM_EMAIL ?? "noreply@interiorscape.ae";
  const resend = new Resend(process.env.RESEND_API_KEY);

  const engagementLabel: Record<LeadInput["engagement"], string> = {
    "design-and-build": "Design and build",
    "execution-only": "Execution only (design already in hand)",
    "design-only": "Design only",
    unsure: "Not yet sure",
  };

  await resend.emails.send({
    from: `InteriorScape Concierge <${from}>`,
    to: [to],
    replyTo: lead.email || undefined,
    subject: `New concierge lead: ${lead.name} (${lead.service})`,
    html: leadHtml(lead, engagementLabel[lead.engagement], messages),
    text: leadText(lead, engagementLabel[lead.engagement], messages),
  });
}

function esc(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function leadHtml(
  d: LeadInput,
  engagement: string,
  messages: { role: string; content: string }[]
) {
  const row = (label: string, value?: string) =>
    value
      ? `<tr><td style="color:#888;width:130px;vertical-align:top">${label}</td><td>${esc(
          value
        )}</td></tr>`
      : "";

  const transcript = messages
    .map(
      (m) =>
        `<p style="margin:4px 0"><span style="color:#888">${
          m.role === "user" ? "Visitor" : "Concierge"
        }:</span> ${esc(m.content)}</p>`
    )
    .join("");

  return `
    <div style="font-family:Georgia,serif;line-height:1.5;color:#0B0B0B;max-width:600px">
      <p style="text-transform:uppercase;letter-spacing:0.18em;font-size:11px;color:#C4973A;font-family:Helvetica,sans-serif">
        New concierge lead · interiorscape.ae
      </p>
      <h1 style="font-size:24px;margin:8px 0 8px 0;color:#1E3A5F">${esc(d.name)}</h1>
      <p style="font-size:15px;font-style:italic;color:#333;margin:0 0 20px 0">${esc(
        d.summary
      )}</p>

      <table cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%;font-family:Helvetica,sans-serif;font-size:14px">
        ${row("Email", d.email)}
        ${row("Phone", d.phone)}
        ${row("Service", d.service)}
        ${row("Engagement", engagement)}
        ${row("Scope", d.scope)}
        ${row("Location", d.location)}
        ${row("Timeline", d.timeline)}
        ${row("Budget", d.budget)}
      </table>

      <hr style="border:none;border-top:1px solid #EDE7DC;margin:24px 0" />

      <p style="text-transform:uppercase;letter-spacing:0.18em;font-size:11px;color:#888;font-family:Helvetica,sans-serif">
        Conversation
      </p>
      <div style="font-family:Helvetica,sans-serif;font-size:13px;color:#333">${transcript}</div>
    </div>
  `;
}

function leadText(
  d: LeadInput,
  engagement: string,
  messages: { role: string; content: string }[]
) {
  const line = (label: string, value?: string) =>
    value ? `${label}: ${value}` : "";
  return [
    `New concierge lead · interiorscape.ae`,
    ``,
    d.summary,
    ``,
    line("Name", d.name),
    line("Email", d.email),
    line("Phone", d.phone),
    line("Service", d.service),
    line("Engagement", engagement),
    line("Scope", d.scope),
    line("Location", d.location),
    line("Timeline", d.timeline),
    line("Budget", d.budget),
    ``,
    `Conversation:`,
    ...messages.map(
      (m) => `${m.role === "user" ? "Visitor" : "Concierge"}: ${m.content}`
    ),
  ]
    .filter((l) => l !== "")
    .join("\n");
}
