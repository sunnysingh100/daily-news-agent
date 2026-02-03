/**
 * Test script to verify Gmail email sending
 * Run with: pnpm test:email
 */

import "dotenv/config";
import nodemailer from "nodemailer";

async function testEmailSending() {
  console.log("📧 Testing Gmail email sending...\n");

  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  const recipient = process.env.RECIPIENT_EMAIL;

  if (!user || !pass) {
    console.error("❌ Missing GMAIL_USER or GMAIL_APP_PASSWORD in .env file");
    process.exit(1);
  }

  if (!recipient) {
    console.error("❌ Missing RECIPIENT_EMAIL in .env file");
    process.exit(1);
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {user, pass},
  });

  try {
    const info = await transporter.sendMail({
      from: `"Daily News Agent" <${user}>`,
      to: recipient,
      subject: "🧪 Test Email from Daily News Agent",
      html: `
        <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
          <h2>✅ Email Test Successful!</h2>
          <p>If you're reading this, your Gmail configuration is working correctly.</p>
          <p style="color: #666; font-size: 14px;">
            Sent: ${new Date().toLocaleString()}
          </p>
        </div>
      `,
    });

    console.log("✅ Email sent successfully!");
    console.log(`📬 Message ID: ${info.messageId}`);
    console.log(`📮 Sent to: ${recipient}`);
  } catch (error) {
    console.error("❌ Email test failed:");
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

testEmailSending();
