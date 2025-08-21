const express = require("express");
const bcrypt = require("bcryptjs");
const pool = require("../config/db");
const auth = require("../middleware/auth");

const router = express.Router();

// GET /api/users/profile
router.get("/profile", auth, async (req, res) => {
  try {
    const r = await pool.query(
      "SELECT user_id, user_name, email FROM users WHERE user_id=$1",
      [req.userId]
    );
    res.json(r.rows[0] || {});
  } catch (e) {
    console.error("Profile get error:", e);
    res.status(500).json({ message: "Server error" });
  }
});

// PUT /api/users/profile  { user_name?, email?, password? }
router.put("/profile", auth, async (req, res) => {
  try {
    const { user_name, email, password } = req.body || {};
    const sets = [];
    const vals = [];
    let i = 1;

    // treat as "provided" if key exists, not just truthy
    const has = (k) => Object.prototype.hasOwnProperty.call(req.body || {}, k);

    if (has("user_name")) { sets.push(`user_name=$${i++}`); vals.push(user_name); }
    if (has("email"))     { sets.push(`email=$${i++}`);     vals.push(email); }
    if (has("password")) {
      if (typeof password === "string" && password.length) {
        sets.push(`password=$${i++}`);
        vals.push(await bcrypt.hash(password, 10));
      }
      // empty string password -> ignore
    }

    if (!sets.length) return res.status(400).json({ message: "No changes" });

    vals.push(req.userId);
    const r = await pool.query(
      `UPDATE users SET ${sets.join(", ")} WHERE user_id=$${i} RETURNING user_id, user_name, email`,
      vals
    );
    res.json(r.rows[0]);
  } catch (e) {
    console.error("Profile update error:", e);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
