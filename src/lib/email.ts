import "server-only";
import { getEnv } from "./env";
import { logger } from "./logger";
import { escapeHtml, stripNewlines } from "./security";

export type EmailResult = { status: "sent" } | { status: "skipped"; reason: string } | { status: "failed"; reason: string };

interface Message {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}

export function emailConfigStatus(): { configured: boolean; reason?: string } {
  const env = getEnv();
  if (env.EMAIL_PROVIDER === "none") return { configured: false, reason: "EMAIL_PROVIDER is none" };
  if (!env.EMAIL_API_KEY) return { configured: false, reason: "EMAIL_API_KEY missing" };
  if (!env.EMAIL_FROM) return { configured: false, reason: "EMAIL_FROM missing" };
  return { configured: true };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Never throws. A failed email must never undo a saved record. */
async function send(msg: Message): Promise<EmailResult> {
  const cfg = emailConfigStatus();
  if (!cfg.configured) return { status: "skipped", reason: cfg.reason! };
  const env = getEnv();

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${env.EMAIL_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: env.EMAIL_FROM,
          to: [msg.to],
          subject: stripNewlines(msg.subject),
          html: msg.html,
          ...(msg.replyTo ? { reply_to: msg.replyTo } : {}),
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) return { status: "sent" };
      if (res.status < 500 && res.status !== 429) {
        logger.error("email.rejected", { httpStatus: res.status });
        return { status: "failed", reason: `provider_${res.status}` };
      }
      logger.warn("email.retry", { attempt, httpStatus: res.status });
    } catch {
      logger.warn("email.retry", { attempt, error: "network_or_timeout" });
    }
    if (attempt < 3) await sleep(300 * 2 ** (attempt - 1));
  }
  return { status: "failed", reason: "retries_exhausted" };
}

function table(fields: Record<string, string | undefined>) {
  const rows = Object.entries(fields)
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#666">${escapeHtml(k)}</td><td style="padding:4px 0">${escapeHtml(v!).replace(/\n/g, "<br>")}</td></tr>`)
    .join("");
  return `<table style="font-family:Arial,sans-serif;font-size:14px">${rows}</table>`;
}

export async function notifyBusiness(args: {
  subject: string;
  fields: Record<string, string | undefined>;
  replyTo?: string;
}): Promise<EmailResult> {
  const to = getEnv().BUSINESS_EMAIL;
  if (!to) return { status: "skipped", reason: "BUSINESS_EMAIL missing" };
  return send({ to, subject: `[AURA] ${args.subject}`, html: table(args.fields), replyTo: args.replyTo });
}

export async function confirmToCustomer(args: { to: string; name: string; subject: string; body: string }): Promise<EmailResult> {
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6">
    <p>Dear ${escapeHtml(args.name)},</p><p>${escapeHtml(args.body)}</p><p>— AURA</p></div>`;
  return send({ to: args.to, subject: args.subject, html });
}

export function unsubscribeUrl(token: string) {
  return `${getEnv().NEXT_PUBLIC_SITE_URL}/api/newsletter/unsubscribe?token=${encodeURIComponent(token)}`;
}
