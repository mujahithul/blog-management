const express = require("express");
const auth = require("../middleware/auth");
const pool = require("../config/db"); // ⬅️ needed for CSV export
const { createPost, listPosts, getPost, updatePost, deletePost } = require("../controllers/postController");

const router = express.Router();

// List
router.get("/", listPosts);

// ✅ CSV export (must come BEFORE "/:id")
router.get("/export/csv", auth, async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT post_id, title, category, status, created_at
       FROM blog_posts
       WHERE user_id=$1
       ORDER BY created_at DESC`,
      [req.userId]
    );

    const header = "post_id,post_title,category,status,created_date\n";
    const csv =
      header +
      r.rows
        .map(
          (p) =>
            `${p.post_id},"${(p.title || "").replace(/"/g, '""')}",${p.category || ""},${p.status || ""},${p.created_at.toISOString()}`
        )
        .join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=posts.csv");
    res.send(csv);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

// Get by id
router.get("/:id", getPost);

// Protected CRUD
router.post("/", auth, createPost);
router.put("/:id", auth, updatePost);
router.delete("/:id", auth, deletePost);

module.exports = router;
