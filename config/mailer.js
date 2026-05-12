const nodemailer = require("nodemailer");

const getTransporter = () => nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

const sendVerificationEmail = async (to, token) => {
    // This should point to the FRONTEND application URL, not the backend API
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const link = `${frontendUrl}/verify-email?token=${token}`;
    await getTransporter().sendMail({
        from: `"Scoperia" <${process.env.EMAIL_USER}>`,
        to,
        subject: "Verify your email",
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
                <h2 style="color: #333;">Email Verification</h2>
                <p>Click the button below to verify your email address:</p>
                <a href="${link}" style="display: inline-block; padding: 12px 24px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 6px; font-size: 16px;">
                    Verify Email
                </a>
                <p style="margin-top: 20px; color: #888; font-size: 12px;">This link expires in 1 hour.</p>
            </div>
        `,
    });
};

const sendResetEmail = async (to, token) => {
    // This should point to the FRONTEND application URL, not the backend API
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const link = `${frontendUrl}/reset-password?token=${token}`;
    await getTransporter().sendMail({
        from: `"Scoperia" <${process.env.EMAIL_USER}>`,
        to,
        subject: "Reset your password",
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
                <h2 style="color: #333;">Password Reset</h2>
                <p>Click the button below to reset your password:</p>
                <a href="${link}" style="display: inline-block; padding: 12px 24px; background-color: #DC2626; color: white; text-decoration: none; border-radius: 6px; font-size: 16px;">
                    Reset Password
                </a>
                <p style="margin-top: 20px; color: #888; font-size: 12px;">This link expires in 1 hour. If you didn't request this, ignore this email.</p>
            </div>
        `,
    });
};

module.exports = { sendVerificationEmail, sendResetEmail };
