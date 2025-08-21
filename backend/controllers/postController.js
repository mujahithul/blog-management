const pool = require("../config/db");
const ALLOWED = ["Personal", "Tech", "Travel", "Food"];
const normCat = c => (ALLOWED.find(x => x.toLowerCase() === String(c||"").toLowerCase()) || null);
const normStatus = s => (String(s||"Draft").toLowerCase()==="published" ? "Published" : "Draft");

// CREATE  { post_title, content, category, status }
exports.createPost = async (req, res) => {
  try {
    const { post_title, content, category, status } = req.body || {};
    if (!post_title || !content) return res.status(400).json({ message: "Post Title & Content required" });
    const r = await pool.query(
      `INSERT INTO blog_posts (user_id, title, content, category, status)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING post_id, user_id, title, content, category, status, created_at, updated_at`,
      [req.userId, post_title, content, normCat(category), normStatus(status)]
    );
    const p = r.rows[0];
    res.status(201).json({ post_id:p.post_id,user_id:p.user_id,post_title:p.title,content:p.content,
      category:p.category,status:p.status,created_date:p.created_at,updated_date:p.updated_at });
  } catch (e) { console.error(e); res.status(500).json({ message:"Server error" }); }
};

// LIST  → [{ post_id, post_title, category, status, created_date }]
exports.listPosts = async (req, res) => {
  try {
    const { q, status, category, page=1, limit=50 } = req.query;
    const where=[], args=[]; let i=1;
    if (q) { where.push(`(title ILIKE $${i} OR content ILIKE $${i})`); args.push(`%${q}%`); i++; }
    if (status) { where.push(`status=$${i}`); args.push(normStatus(status)); i++; }
    if (category) { where.push(`category=$${i}`); args.push(normCat(category)); i++; }
    const sql = `
      SELECT post_id, title, category, status, created_at
      FROM blog_posts
      ${where.length? "WHERE "+where.join(" AND "):""}
      ORDER BY created_at DESC
      LIMIT ${Number(limit)} OFFSET ${(Number(page)-1)*Number(limit)}
    `;
    const r = await pool.query(sql, args);
    res.json(r.rows.map(p => ({ post_id:p.post_id, post_title:p.title, category:p.category, status:p.status, created_date:p.created_at })));
  } catch (e) { console.error(e); res.status(500).json({ message:"Server error" }); }
};

// GET BY ID
exports.getPost = async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT post_id, title, content, category, status, created_at FROM blog_posts WHERE post_id=$1`, [req.params.id]
    );
    if (!r.rowCount) return res.status(404).json({ message:"Not found" });
    const p = r.rows[0];
    res.json({ post_id:p.post_id, post_title:p.title, content:p.content, category:p.category, status:p.status, created_date:p.created_at });
  } catch (e) { console.error(e); res.status(500).json({ message:"Server error" }); }
};

// UPDATE  { post_title, content, category, status }
exports.updatePost = async (req, res) => {
  try {
    const { id } = req.params; const { post_title, content, category, status } = req.body || {};
    const own = await pool.query("SELECT 1 FROM blog_posts WHERE post_id=$1 AND user_id=$2",[id, req.userId]);
    if (!own.rowCount) return res.status(403).json({ message:"Not allowed" });
    const r = await pool.query(
      `UPDATE blog_posts SET title=$1, content=$2, category=$3, status=$4, updated_at=NOW()
       WHERE post_id=$5
       RETURNING post_id, user_id, title, content, category, status, created_at, updated_at`,
      [post_title, content, normCat(category), normStatus(status), id]
    );
    const p = r.rows[0];
    res.json({ post_id:p.post_id,user_id:p.user_id,post_title:p.title,content:p.content,
      category:p.category,status:p.status,created_date:p.created_at,updated_date:p.updated_at });
  } catch (e) { console.error(e); res.status(500).json({ message:"Server error" }); }
};

// DELETE
exports.deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    const own = await pool.query("SELECT 1 FROM blog_posts WHERE post_id=$1 AND user_id=$2",[id, req.userId]);
    if (!own.rowCount) return res.status(403).json({ message:"Not allowed" });
    await pool.query("DELETE FROM blog_posts WHERE post_id=$1",[id]);
    res.json({ message:"Post removed" });
  } catch (e) { console.error(e); res.status(500).json({ message:"Server error" }); }
};
