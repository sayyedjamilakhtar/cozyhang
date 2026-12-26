import nodemailer from "nodemailer";

// Send a clean 6-digit OTP email using Gmail App Password
const sendOtpEmail = async (toEmail: string, name: string, otp: string) => {
  const emailUser = process.env.EMAIL_USER;
  const emailPass = process.env.EMAIL_PASS;

  if (!emailUser || !emailPass) {
    throw new Error("EMAIL_USER or EMAIL_PASS is missing in .env");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });

  await transporter.sendMail({
    from: `"CozyHang" <${emailUser}>`,
    to: toEmail,
    subject: "Verify your CozyHang email",
    text: `Hi ${name}, your CozyHang verification code is ${otp}. It expires in 10 minutes.`,
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #fdf4e3; color: #3b1a0a; border-radius: 12px;">
        <h2 style="margin-top: 0;">Welcome to CozyHang, ${name}!</h2>
        <p>Use the verification code below to confirm your email address:</p>
        <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; background: #1c140f; color: #ffb75e; padding: 14px 20px; border-radius: 10px; text-align: center; margin: 20px 0;">
          ${otp}
        </div>
        <p style="font-size: 13px; color: #755644;">This code expires in 10 minutes. If you didn't request this, you can safely ignore this email.</p>
      </div>
    `,
  });
};

export default sendOtpEmail;
