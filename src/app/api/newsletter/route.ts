import { NextRequest, NextResponse } from "next/server";
import { Pool } from "pg";
import nodemailer from "nodemailer";

let pool: Pool | null = null;

function getPool(): Pool | null {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) return null;
  if (!pool) {
    pool = new Pool({
      connectionString: dbUrl,
      ssl: { rejectUnauthorized: false },
      max: 5,
    });
  }
  return pool;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const source = String(body?.source || "footer").trim();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const db = getPool();
    if (db) {
      await db.query(
        "INSERT INTO subscribers (email, source) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING",
        [email, source]
      );
    }

    const smtpUser = (process.env.SMTP_USER || "").trim();
    const smtpPass = (process.env.SMTP_PASS || "").trim();
    if (smtpUser && smtpPass) {
      const smtpHost = (process.env.SMTP_HOST || "smtp.gmail.com").trim();
      const smtpPort = Number(process.env.SMTP_PORT || 587);
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: { user: smtpUser, pass: smtpPass },
      });

      const fromAddress = (process.env.SMTP_FROM || `"Suitoholic" <${smtpUser}>`).trim();
      const adminRecipient = (process.env.ADMIN_EMAIL || smtpUser).trim();

      await Promise.allSettled([
        transporter.sendMail({
          from: fromAddress,
          to: email,
          subject: "Welcome to Suitoholic — Newsletter Subscription Confirmed",
          html: `
            <div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto; color: #1C1B19; padding: 24px; background: #FAF8F5; border: 1px solid #E5E3DD;">
              <h2 style="margin: 0 0 12px; letter-spacing: 0.06em;">SUITOHOLIC</h2>
              <p style="font-family: sans-serif; font-size: 14px; line-height: 1.6;">
                Thank you for subscribing to the Suitoholic Newsletter! You will now receive exclusive fabric drops, craftsmanship journals, and members-only offers directly in your inbox.
              </p>
            </div>
          `,
        }),
        adminRecipient
          ? transporter.sendMail({
              from: fromAddress,
              to: adminRecipient,
              subject: `New Newsletter Subscriber: ${email}`,
              text: `New subscriber joined the Suitoholic newsletter.\n\nEmail: ${email}\nSource: ${source}`,
            })
          : Promise.resolve(),
      ]);
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to subscribe";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
