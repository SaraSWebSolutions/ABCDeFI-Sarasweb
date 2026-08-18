const nodemailer = require("nodemailer");
const logger = require("../logger");

let transporter = null;

try {
  if (
    process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS
  ) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 465),
      secure:
        String(process.env.SMTP_SECURE || "true").toLowerCase() === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 8000,
    });
  }
} catch (err) {
  logger.warn(`SMTP Transporter initialization warning: ${err.message}`);
}

module.exports = async function sendMail({ to, subject, html }) {
  const isDev =
    process.env.NODE_ENV !== "production" ||
    process.env.DEBUG_OTP === "true";

  // LOCAL DEVELOPMENT:
  // Do not depend on SMTP. Print OTP directly in the backend terminal.
  if (isDev) {
    const otpMatch = html ? html.match(/\b\d{6}\b/) : null;

    console.log("\n=======================================================");
    console.log(`📧 [DEV EMAIL SIMULATOR] To: ${to}`);
    console.log(`📌 Subject: ${subject}`);

    if (otpMatch) {
      console.log(
        `🔑 Verification Code (OTP): >>> ${otpMatch[0]} <<<`
      );
    } else {
      console.log("⚠️ No 6-digit OTP found in email content.");
    }

    console.log("=======================================================\n");

    return {
      messageId: "dev-simulated-message-id",
      simulated: true,
    };
  }

  // PRODUCTION:
  // Actually send email through SMTP.
  if (!transporter) {
    throw new Error("SMTP Transporter not configured or missing credentials");
  }

  return await transporter.sendMail({
    from: `"ABCDeFi" <${process.env.SMTP_USER}>`,
    to,
    subject,
    html,
  });
};
