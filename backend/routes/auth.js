const express = require("express");
const bcrypt = require("bcrypt");
const { body, validationResult } = require("express-validator");

const { pool, logAudit } = require("../db");
const { generateOtp, hashOtp, verifyOtpHash } = require("../utils/otp");
const { sendOtpEmail } = require("../utils/mailer");
const { requireAuth, signToken } = require("../middleware/auth");
const { authLimiter } = require("../middleware/rateLimiter");

const router = express.Router();

const OTP_TTL_MINUTES = 10;
const MAX_FAILED_LOGINS = 5;
const LOCKOUT_MINUTES = 15;

function getClientIp(req) {
  return req.headers["x-forwarded-for"] || req.socket.remoteAddress;
}
async function createAndSendOtp(userId, email, purpose) {
  const code = generateOtp();
  const codeHash = await hashOtp(code);
  const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);

  await pool.query(
    "INSERT INTO otp_codes (user_id, code_hash, purpose, expires_at) VALUES ($1,$2,$3,$4)",
    [userId, codeHash, purpose, expiresAt]
  );

  await sendOtpEmail(email, code, purpose);
}

router.post(
  "/register",
  authLimiter,
  [
    body("full_name").trim().isLength({ min: 2 }).escape(),
    body("email").isEmail().normalizeEmail(),
    body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters"),
    body("phone").optional().trim(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { full_name, email, password, phone } = req.body;

    try {
      const existing = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
      if (existing.rows.length > 0) {
        return res.status(409).json({ error: "An account with this email already exists" });
      }

      const passwordHash = await bcrypt.hash(password, 12);

      const result = await pool.query(
        `INSERT INTO users (full_name, email, phone, password_hash, role, is_verified)
         VALUES ($1,$2,$3,$4,'citizen', FALSE) RETURNING id, email`,
        [full_name, email, phone || null, passwordHash]
      );

      const user = result.rows[0];
      await createAndSendOtp(user.id, user.email, "register");
      await logAudit(user.id, "register_initiated", getClientIp(req));

      res.status(201).json({ message: "Registered. Check your email for a verification code." });
    } catch (error) {
      res.status(500).json({ error: "Registration failed" });
    }
  }
);
router.post(
  "/verify-register",
  authLimiter,
  [body("email").isEmail().normalizeEmail(), body("code").isLength({ min: 6, max: 6 })],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { email, code } = req.body;

    try {
      const userRes = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
      if (userRes.rows.length === 0) {
        return res.status(400).json({ error: "Invalid request" });
      }
      const user = userRes.rows[0];

      const otpRes = await pool.query(
        `SELECT * FROM otp_codes WHERE user_id = $1 AND purpose = 'register' AND consumed = FALSE
         ORDER BY created_at DESC LIMIT 1`,
        [user.id]
      );

      if (otpRes.rows.length === 0) {
        return res.status(400).json({ error: "No pending verification code. Please register again." });
      }

      const otp = otpRes.rows[0];

      if (new Date(otp.expires_at) < new Date()) {
        return res.status(400).json({ error: "Code expired. Please request a new one." });
      }
      if (otp.attempts >= 5) {
        return res.status(429).json({ error: "Too many attempts. Please request a new code." });
      }

      const valid = await verifyOtpHash(code, otp.code_hash);
      if (!valid) {
        await pool.query("UPDATE otp_codes SET attempts = attempts + 1 WHERE id = $1", [otp.id]);
        return res.status(400).json({ error: "Incorrect code" });
      }

      await pool.query("UPDATE otp_codes SET consumed = TRUE WHERE id = $1", [otp.id]);
      await pool.query("UPDATE users SET is_verified = TRUE WHERE id = $1", [user.id]);
      await logAudit(user.id, "register_verified", getClientIp(req));

      const token = signToken({ ...user, role: "citizen" });
      res.json({
        token,
        user: { id: user.id, full_name: user.full_name, email: user.email, role: "citizen" },
      });
    } catch (error) {
      res.status(500).json({ error: "Verification failed" });
    }
  }
);
router.post(
  "/login",
  authLimiter,
  [body("email").isEmail().normalizeEmail(), body("password").notEmpty()],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const { email, password } = req.body;

    try {
      const userRes = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
      const genericError = { error: "Invalid email or password" };

      if (userRes.rows.length === 0) {
        return res.status(401).json(genericError);
      }
      const user = userRes.rows[0];

      if (user.locked_until && new Date(user.locked_until) > new Date()) {
        return res.status(423).json({ error: "Account temporarily locked. Try again later." });
      }

      const validPassword = await bcrypt.compare(password, user.password_hash);
      if (!validPassword) {
        const attempts = user.failed_login_attempts + 1;
        if (attempts >= MAX_FAILED_LOGINS) {
          const lockedUntil = new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000);
          await pool.query(
            "UPDATE users SET failed_login_attempts = 0, locked_until = $1 WHERE id = $2",
            [lockedUntil, user.id]
          );
          await logAudit(user.id, "account_locked", getClientIp(req));
          return res.status(423).json({ error: "Too many failed attempts. Account locked for 15 minutes." });
        }
        await pool.query("UPDATE users SET failed_login_attempts = $1 WHERE id = $2", [attempts, user.id]);
        return res.status(401).json(genericError);
      }

      if (!user.is_verified) {
        return res.status(403).json({ error: "Account not verified. Please complete registration verification." });
      }

      await pool.query("UPDATE users SET failed_login_attempts = 0, locked_until = NULL WHERE id = $1", [user.id]);
      await createAndSendOtp(user.id, user.email, "login");
      await logAudit(user.id, "login_otp_sent", getClientIp(req));

      res.json({ message: "OTP sent to your email. Please verify to complete login." });
    } catch (error) {
      res.status(500).json({ error: "Login failed" });
    }
  }
);
router.post(
  "/verify-login",
  authLimiter,
  [body("email").isEmail().normalizeEmail(), body("code").isLength({ min: 6, max: 6 })],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }
    const { email, code } = req.body;
    try {
      const userRes = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
      if (userRes.rows.length === 0) {
        return res.status(400).json({ error: "Invalid request" });
      }
      const user = userRes.rows[0];
      const otpRes = await pool.query(
        `SELECT * FROM otp_codes WHERE user_id = $1 AND purpose = 'login' AND consumed = FALSE ORDER BY created_at DESC LIMIT 1`,
        [user.id]
      );
      if (otpRes.rows.length === 0) {
        return res.status(400).json({ error: "No pending login code. Please log in again." });
      }
      const otp = otpRes.rows[0];
      if (new Date(otp.expires_at) < new Date()) {
        return res.status(400).json({ error: "Code expired. Please log in again." });
      }
      if (otp.attempts >= 5) {
        return res.status(429).json({ error: "Too many attempts. Please log in again." });
      }
      const valid = await verifyOtpHash(code, otp.code_hash);
      if (!valid) {
        await pool.query("UPDATE otp_codes SET attempts = attempts + 1 WHERE id = $1", [otp.id]);
        return res.status(400).json({ error: "Incorrect code" });
      }
      await pool.query("UPDATE otp_codes SET consumed = TRUE WHERE id = $1", [otp.id]);
      await logAudit(user.id, "login_success", getClientIp(req));
      const token = signToken(user);
      res.json({
        token,
        user: {
          id: user.id,
          full_name: user.full_name,
          email: user.email,
          role: user.role,
          department_id: user.department_id,
        },
      });
    } catch (error) {
      res.status(500).json({ error: "Verification failed" });
    }
  }
);
router.post(
  "/resend-otp",
  authLimiter,
  [body("email").isEmail().normalizeEmail(), body("purpose").isIn(["register", "login"])],
  async (req, res) => {
    const { email, purpose } = req.body;
    try {
      const userRes = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
      if (userRes.rows.length === 0) {
        return res.json({ message: "If an account exists, a new code has been sent." });
      }
      const user = userRes.rows[0];
      await createAndSendOtp(user.id, user.email, purpose);
      res.json({ message: "If an account exists, a new code has been sent." });
    } catch (error) {
      res.status(500).json({ error: "Could not resend code" });
    }
  }
);
router.get("/me", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, full_name, email, role, department_id, phone, created_at FROM users WHERE id = $1",
      [req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "User not found" });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: "Could not fetch profile" });
  }
});

module.exports = router;
