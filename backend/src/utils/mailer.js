import nodemailer from "nodemailer";

let cachedTransporter = null;

function isSmtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.NOTIFY_EMAIL
  );
}

function getTransporter() {
  if (!isSmtpConfigured()) return null;
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return cachedTransporter;
}

/**
 * Optional SMTP notification on new inquiries.
 * Never throws or blocks database persistence if SMTP is absent or fails.
 */
export async function sendInquiryNotification(inquiry) {
  const transporter = getTransporter();
  if (!transporter) return { sent: false, reason: "smtp_not_configured" };

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: process.env.NOTIFY_EMAIL,
      replyTo: inquiry.email,
      subject: `[QUBIX] New Inquiry — ${inquiry.projectType} from ${inquiry.name}`,
      text: [
        `Name: ${inquiry.name}`,
        `Email: ${inquiry.email}`,
        inquiry.businessName ? `Business / Brand: ${inquiry.businessName}` : null,
        `Project Type: ${inquiry.projectType}`,
        inquiry.budget ? `Budget Range: ${inquiry.budget}` : null,
        "",
        "Message:",
        inquiry.message,
      ]
        .filter(Boolean)
        .join("\n"),
    });
    return { sent: true };
  } catch (err) {
    console.warn("[Mailer] Failed to send notification email:", err.message);
    return { sent: false, reason: "smtp_error" };
  }
}
