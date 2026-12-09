import nodemailer from "nodemailer";

/* ==================================================
   ENVIRONMENT CONFIGURATION
================================================== */

const EMAIL_HOST = (process.env.EMAIL_HOST || "smtp.gmail.com").trim();

const EMAIL_PORT = Number(process.env.EMAIL_PORT || 587);

const EMAIL_USER = process.env.EMAIL_USER?.trim();

const EMAIL_PASSWORD = process.env.EMAIL_PASSWORD?.trim();

/* ==================================================
   CONFIGURATION VALIDATION
================================================== */

const emailConfigured = Boolean(
  EMAIL_HOST &&
  EMAIL_USER &&
  EMAIL_PASSWORD &&
  Number.isInteger(EMAIL_PORT) &&
  EMAIL_PORT > 0 &&
  EMAIL_PORT <= 65535,
);

if (!EMAIL_CONFIGURED_CHECK()) {
  console.warn(
    "Email configuration is incomplete or invalid. Contact confirmation emails will not work.",
  );
}

function EMAIL_CONFIGURED_CHECK() {
  return emailConfigured;
}

/* ==================================================
   SMTP TRANSPORTER
================================================== */

const transporter = nodemailer.createTransport({
  host: EMAIL_HOST,

  port: EMAIL_PORT,

  // Gmail:
  // 587 = STARTTLS
  // 465 = implicit TLS
  secure: EMAIL_PORT === 465,

  // Prefer IPv4 for Railway environments.
  family: 4,

  // Only configure authentication when credentials exist.
  ...(EMAIL_USER && EMAIL_PASSWORD
    ? {
        auth: {
          user: EMAIL_USER,
          pass: EMAIL_PASSWORD,
        },
      }
    : {}),

  // Require encrypted SMTP communication.
  requireTLS: EMAIL_PORT === 587,

  tls: {
    minVersion: "TLSv1.2",
  },

  // Connection timeouts.
  connectionTimeout: 15000,
  greetingTimeout: 15000,
  socketTimeout: 20000,
  dnsTimeout: 10000,
});

/* ==================================================
   VERIFY SMTP CONNECTION
================================================== */

export const verifyMailer = async () => {
  if (!emailConfigured) {
    throw new Error(
      "Cannot verify SMTP: email configuration is incomplete or invalid.",
    );
  }

  try {
    await transporter.verify();

    console.log("SMTP connection verified successfully.");

    return true;
  } catch (error) {
    console.error("SMTP connection verification failed:", error.message);

    throw error;
  }
};

/* ==================================================
   EXPORT TRANSPORTER
================================================== */

export default transporter;
