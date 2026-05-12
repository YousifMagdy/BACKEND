const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { sendVerificationEmail, sendResetEmail } = require("../config/mailer");

// ─── Register ────────────────────────────────────────────────────────────────
exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existing = await User.findOne({ email });
        if (existing) return res.status(400).json({ message: "Email already registered" });

        const hashed = await bcrypt.hash(password, 10);

        // Generate verification token (valid for 1 hour)
        const verifyToken = crypto.randomBytes(32).toString("hex");
        const verifyTokenExpiry = new Date(Date.now() + 60 * 60 * 1000);

        await User.create({
            name,
            email,
            password: hashed,
            verifyToken,
            verifyTokenExpiry,
        });

        await sendVerificationEmail(email, verifyToken);

        res.json({ message: "Registered successfully. Please check your email to verify your account." });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// ─── Verify Email ─────────────────────────────────────────────────────────────
exports.verifyEmail = async (req, res) => {
    try {
        const { token } = req.query;

        const user = await User.findOne({
            verifyToken: token,
            verifyTokenExpiry: { $gt: new Date() },
        });

        if (!user) return res.status(400).json({ message: "Invalid or expired verification link" });

        user.isVerified = true;
        user.verifyToken = undefined;
        user.verifyTokenExpiry = undefined;
        await user.save();

        res.json({ message: "Email verified successfully. You can now login." });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// ─── Login ────────────────────────────────────────────────────────────────────
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: "User not found" });

        if (!user.isVerified) return res.status(403).json({ message: "Please verify your email first" });

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(400).json({ message: "Wrong password" });

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

        res.json({ token });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// ─── Forgot Password ──────────────────────────────────────────────────────────
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: "No account found with this email" });

        // Generate reset token (valid for 1 hour)
        const resetToken = crypto.randomBytes(32).toString("hex");
        user.resetToken = resetToken;
        user.resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000);
        await user.save();

        await sendResetEmail(email, resetToken);

        res.json({ message: "Password reset link sent to your email." });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// ─── Reset Password ───────────────────────────────────────────────────────────
exports.resetPassword = async (req, res) => {
    try {
        const { token } = req.query;
        const { password } = req.body;

        const user = await User.findOne({
            resetToken: token,
            resetTokenExpiry: { $gt: new Date() },
        });

        if (!user) return res.status(400).json({ message: "Invalid or expired reset link" });

        user.password = await bcrypt.hash(password, 10);
        user.resetToken = undefined;
        user.resetTokenExpiry = undefined;
        await user.save();

        res.json({ message: "Password reset successfully. You can now login." });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};