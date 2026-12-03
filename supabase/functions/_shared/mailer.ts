// Shared by the send-email and razorpay Edge Functions: API keys and mail sending.
import nodemailer from 'npm:nodemailer@6.9.16';

export const env = (k: string) => Deno.env.get(k) ?? '';

// Projects on the new API keys get SUPABASE_SECRET_KEYS / SUPABASE_PUBLISHABLE_KEYS
// (JSON maps of name -> key); older projects get the legacy JWT keys.
export function pickKey(jsonVar: string, legacyVar: string) {
  try {
    const keys = JSON.parse(env(jsonVar) || '{}');
    const key = keys.default ?? Object.values(keys)[0];
    if (typeof key === 'string' && key) return key;
  } catch { /* fall back to the legacy key */ }
  return env(legacyVar);
}

export type Mail = { to: string; subject: string; html: string; text: string };

// Sends through your own mailbox (e.g. Hostinger Email) over SMTP.
// Supabase blocks outgoing ports 25 and 587, so use port 465 (SSL).
async function sendViaSmtp(mail: Mail) {
  const from = env('EMAIL_FROM') || env('SMTP_USER');
  try {
    const transport = nodemailer.createTransport({
      host: env('SMTP_HOST'),
      port: Number(env('SMTP_PORT') || 465),
      secure: true,
      auth: { user: env('SMTP_USER'), pass: env('SMTP_PASS') },
      connectionTimeout: 15000,
      greetingTimeout: 15000,
    });
    const info = await transport.sendMail({
      from, to: mail.to, subject: mail.subject, html: mail.html, text: mail.text,
      replyTo: env('EMAIL_REPLY_TO') || undefined,
      bcc: env('EMAIL_BCC') || undefined,
    });
    return { status: 'sent', providerId: info?.messageId ?? null };
  } catch (err) {
    return { status: 'failed', error: `SMTP error: ${(err as Error).message}` };
  }
}

// SMTP is used when SMTP_HOST is set, otherwise Resend.
export function sendMail(mail: Mail) {
  if (env('SMTP_HOST')) {
    if (!env('SMTP_USER') || !env('SMTP_PASS')) {
      return Promise.resolve({ status: 'skipped', error: 'Email is not set up yet (SMTP_USER or SMTP_PASS missing).' });
    }
    return sendViaSmtp(mail);
  }
  return sendViaResend(mail);
}

async function sendViaResend(mail: Mail) {
  const key = env('RESEND_API_KEY');
  const from = env('EMAIL_FROM');
  if (!key || !from) return { status: 'skipped', error: 'Email is not set up yet (set SMTP_HOST/SMTP_USER/SMTP_PASS, or RESEND_API_KEY and EMAIL_FROM).' };

  const payload: Record<string, unknown> = { from, to: [mail.to], subject: mail.subject, html: mail.html, text: mail.text };
  if (env('EMAIL_REPLY_TO')) payload.reply_to = env('EMAIL_REPLY_TO');
  if (env('EMAIL_BCC')) payload.bcc = [env('EMAIL_BCC')];

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) return { status: 'failed', error: `Resend ${res.status}: ${out?.message ?? 'unknown error'}` };
    return { status: 'sent', providerId: out?.id ?? null };
  } catch (err) {
    return { status: 'failed', error: `Could not reach Resend: ${(err as Error).message}` };
  }
}

