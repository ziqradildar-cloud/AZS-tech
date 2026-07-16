const express = require("express");
const { body, validationResult } = require("express-validator");

const { pool, logAudit } = require("../db");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

function getClientIp(req) {
  return req.headers["x-forwarded-for"] || req.socket.remoteAddress;
}

router.get("/departments", requireAuth, async (req, res) => {
  try {
    const result = await pool.query("SELECT id, name FROM departments ORDER BY name");
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: "Could not fetch departments" });
  }
});
router.post(
  "/",
  requireAuth,
  [
    body("name").trim().isLength({ min: 2 }).escape(),
    body("email").isEmail().normalizeEmail(),
    body("title").trim().isLength({ min: 3 }).escape(),
    body("category").optional().trim().escape(),
    body("description").optional().trim().escape(),
    body("department_id").isInt(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }
    const { name, email, category, title, description, department_id } = req.body;
    try {
      const result = await pool.query(
        `INSERT INTO complaints (citizen_id, department_id, name, email, category, title, description) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
        [req.user.id, department_id, name, email, category, title, description]
      );
      await logAudit(req.user.id, "complaint_submitted", getClientIp(req), `complaint_id=${result.rows[0].id}`);
      res.status(201).json(result.rows[0]);
    } catch (error) {
      res.status(500).json({ error: "Could not submit complaint" });
    }
  }
);
router.get("/", requireAuth, async (req, res) => {
  try {
    let result;
    if (req.user.role === "citizen") {
      result = await pool.query(
        "SELECT c.*, d.name AS department_name FROM complaints c LEFT JOIN departments d ON c.department_id = d.id WHERE c.citizen_id = $1 ORDER BY c.date DESC",
        [req.user.id]
      );
    } else if (req.user.role === "officer") {
      result = await pool.query(
        "SELECT c.*, d.name AS department_name FROM complaints c LEFT JOIN departments d ON c.department_id = d.id WHERE c.department_id = $1 ORDER BY c.date DESC",
        [req.user.department_id]
      );
    } else {
      result = await pool.query(
        "SELECT c.*, d.name AS department_name FROM complaints c LEFT JOIN departments d ON c.department_id = d.id ORDER BY c.date DESC"
      );
    }
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: "Could not fetch complaints" });
  }
});
router.put(
  "/:id",
  requireAuth,
  requireRole("officer", "admin"),
  [body("status").optional().isIn(["Pending", "In Progress", "Resolved"])],
  async (req, res) => {
    try {
      const result = await pool.query(
        "UPDATE complaints SET status = COALESCE($1, status), updated_at = NOW() WHERE id = $2 RETURNING *",
        [req.body.status, req.params.id]
      );
      if (result.rows.length === 0) return res.status(404).json({ error: "Complaint not found" });
      await logAudit(req.user.id, "complaint_status_updated", getClientIp(req), `id=${req.params.id} -> ${req.body.status}`);
      res.json(result.rows[0]);
    } catch (error) {
      res.status(500).json({ error: "Could not update complaint" });
    }
  }
);

router.put(
  "/:id/escalate",
  requireAuth,
  requireRole("officer"),
  async (req, res) => {
    try {
      const result = await pool.query(
        "UPDATE complaints SET escalated = TRUE, updated_at = NOW() WHERE id = $1 RETURNING *",
        [req.params.id]
      );
      if (result.rows.length === 0) return res.status(404).json({ error: "Complaint not found" });
      await logAudit(req.user.id, "complaint_escalated", getClientIp(req), `id=${req.params.id}`);
      res.json(result.rows[0]);
    } catch (error) {
      res.status(500).json({ error: "Could not escalate complaint" });
    }
  }
);

router.put(
  "/:id/reassign",
  requireAuth,
  requireRole("admin"),
  [body("department_id").isInt()],
  async (req, res) => {
    try {
      const result = await pool.query(
        "UPDATE complaints SET department_id = $1, escalated = FALSE, updated_at = NOW() WHERE id = $2 RETURNING *",
        [req.body.department_id, req.params.id]
      );
      if (result.rows.length === 0) return res.status(404).json({ error: "Complaint not found" });
      await logAudit(req.user.id, "complaint_reassigned", getClientIp(req), `id=${req.params.id} -> dept ${req.body.department_id}`);
      res.json(result.rows[0]);
    } catch (error) {
      res.status(500).json({ error: "Could not reassign complaint" });
    }
  }
);
router.delete("/:id", requireAuth, requireRole("admin"), async (req, res) => {
  try {
    await pool.query("DELETE FROM complaints WHERE id = $1", [req.params.id]);
    await logAudit(req.user.id, "complaint_deleted", getClientIp(req), `id=${req.params.id}`);
    res.json({ message: "Deleted" });
  } catch (error) {
    res.status(500).json({ error: "Could not delete complaint" });
  }
});

module.exports = router;
