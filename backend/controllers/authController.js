const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// POST /api/auth/register  { user_name, email, password }
async function register(req, res) {
  try {
    const { user_name, email, password } = req.body || {};
    if (!user_name || !email || !password)
      return res.status(400).json({ message: "All fields are required" });

    const exist = await pool.query(
      "SELECT 1 FROM users WHERE email=$1 OR user_name=$2",
      [email, user_name]
    );
    if (exist.rowCount) return res.status(400).json({ message: "User already exists" });

    const hashed = await bcrypt.hash(password, 10);

    // IMPORTANT: set legacy `name` too if your table has NOT NULL on name
    const r = await pool.query(
      "INSERT INTO users(name, user_name, email, password) VALUES($1,$2,$3,$4) RETURNING user_id, user_name, email",
      [user_name, user_name, email, hashed]
    );

    res.status(201).json({ message: "User Registered", user: r.rows[0] });
  } catch (e) {
    console.error("Register exception:", e);
    res.status(500).json({ message: "Server error" });
  }
}

// POST /api/auth/login  { user_name, password }  (email also allowed)
async function login(req, res) {
  try {
    const { user_name, email, password } = req.body || {};
    if ((!user_name && !email) || !password)
      return res.status(400).json({ message: "user_name or email and password are required" });

    const r = await pool.query(
      `SELECT user_id, user_name, email, password
       FROM users
       WHERE ($1::text IS NOT NULL AND user_name=$1) OR ($2::text IS NOT NULL AND email=$2)
       LIMIT 1`,
      [user_name || null, email || null]
    );
    if (!r.rowCount) return res.status(400).json({ message: "Invalid credentials" });

    const user = r.rows[0];
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user.user_id }, process.env.JWT_SECRET, { expiresIn: "1h" });
    res.json({ token });
  } catch (e) {
    console.error("Login exception:", e);
    res.status(500).json({ message: "Server error" });
  }
}

module.exports = { register, login };
