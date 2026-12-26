// Send a clean 6-digit OTP email using Brevo's HTTPS API (works on Render Free!)
const sendOtpEmail = async (toEmail: string, name: string, otp: string) => {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;

  if (!apiKey || !senderEmail) {
    throw new Error("BREVO_API_KEY or BREVO_SENDER_EMAIL is missing in .env");
  }

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": apiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: "CozyHang", email: senderEmail },
      to: [{ email: toEmail, name }],
      subject: "Verify your CozyHang email",
      textContent: `Hi ${name}, your CozyHang verification code is ${otp}. It expires in 10 minutes.`,
      htmlContent: `
        <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #fdf4e3; color: #3b1a0a; border-radius: 12px;">
          <h2 style="margin-top: 0;">Welcome to CozyHang, ${name}!</h2>
          <p>Use the verification code below to confirm your email address:</p>
          <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; background: #1c140f; color: #ffb75e; padding: 14px 20px; border-radius: 10px; text-align: center; margin: 20px 0;">
            ${otp}
          </div>
          <p style="font-size: 13px; color: #755644;">This code expires in 10 minutes. If you didn't request this, you can safely ignore this email.</p>
        </div>
      `,
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    console.error("Brevo email error:", res.status, errorText);
    throw new Error("Failed to send verification email. Please try again.");
  }
};

export default sendOtpEmail;
