import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { checkRateLimit, issueChallengeToken, verifyChallengeToken } from '@/lib/rateLimit';
import { escapeHtml, validateContactInput } from '@/lib/validation';
import type { ContactApiResponse, ContactFormPayload } from '@/types';

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return req.headers.get('x-real-ip') || '127.0.0.1';
}

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const token = issueChallengeToken(ip);
  return NextResponse.json({ token }, { status: 200 });
}

export async function POST(req: NextRequest): Promise<NextResponse<ContactApiResponse>> {
  const ip = getClientIp(req);

  // 1. Parse JSON safely
  let body: Partial<ContactFormPayload>;
  try {
    body = (await req.json()) as Partial<ContactFormPayload>;
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Invalid JSON request payload.', code: 'VALIDATION_ERROR' },
      { status: 400 }
    );
  }

  // 2. Honeypot spam check (must be empty)
  if (typeof body.company === 'string' && body.company.trim().length > 0) {
    return NextResponse.json(
      { ok: false, message: 'Spam submission rejected.', code: 'SPAM_DETECTED' },
      { status: 400 }
    );
  }

  // 3. Stateless HMAC challenge token check (anti-bot timing + integrity)
  const tokenCheck = verifyChallengeToken(body.token ?? '', ip);
  if (!tokenCheck.ok) {
    return NextResponse.json(
      {
        ok: false,
        message: tokenCheck.reason || 'Verification failed. Please reload and try again.',
        code: 'SPAM_DETECTED',
      },
      { status: 400 }
    );
  }

  // 4. Rate limiting (Upstash Redis when configured, in-memory fallback otherwise)
  const rateLimit = await checkRateLimit(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        message: `Too many requests. Please try again in ${rateLimit.retryAfterSeconds} seconds.`,
        code: 'RATE_LIMITED',
      },
      {
        status: 429,
        headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) },
      }
    );
  }

  // 5. Server-side field validation
  const validation = validateContactInput({
    name: body.name ?? '',
    email: body.email ?? '',
    subject: body.subject ?? '',
    message: body.message ?? '',
  });

  if (!validation.valid) {
    return NextResponse.json(
      {
        ok: false,
        message: 'Please correct the highlighted fields.',
        fieldErrors: validation.errors,
        code: 'VALIDATION_ERROR',
      },
      { status: 400 }
    );
  }

  // 6. Server-only Resend credential check (never exposed to client)
  const resendApiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.CONTACT_TO_EMAIL;
  const fromEmail = process.env.CONTACT_FROM_EMAIL || 'onboarding@resend.dev';

  if (
    !resendApiKey ||
    resendApiKey === 're_your_api_key_here' ||
    !toEmail ||
    toEmail === 'your-email@example.com'
  ) {
    return NextResponse.json(
      {
        ok: false,
        message:
          'Email delivery is not configured yet. Please add RESEND_API_KEY and CONTACT_TO_EMAIL to server environment variables.',
        code: 'CONFIG_MISSING',
      },
      { status: 503 }
    );
  }

  // 7. Send email via Resend
  const { name, email, subject, message } = validation.sanitized;
  const safeSubject = subject || `Portfolio Inquiry from ${name}`;

  try {
    const resend = new Resend(resendApiKey);
    const { error } = await resend.emails.send({
      from: fromEmail,
      to: [toEmail],
      replyTo: email,
      subject: `[Portfolio] ${safeSubject}`,
      html: `
        <div style="font-family: sans-serif; line-height: 1.6; color: #28282b;">
          <h2>New Portfolio Contact Message</h2>
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Subject:</strong> ${escapeHtml(safeSubject)}</p>
          <hr />
          <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
        </div>
      `,
      text: `New Portfolio Contact Message\n\nName: ${name}\nEmail: ${email}\nSubject: ${safeSubject}\n\n${message}`,
    });

    if (error) {
      return NextResponse.json(
        { ok: false, message: 'Failed to send email. Please try again later.', code: 'EMAIL_FAILED' },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { ok: true, message: 'Message sent successfully. Thank you for reaching out.' },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Unexpected error while sending message.', code: 'EMAIL_FAILED' },
      { status: 500 }
    );
  }
}
