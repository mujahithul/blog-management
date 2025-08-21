const jwt = require("jsonwebtoken");

module.exports = function (req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) return res.status(401).json({ message: "No token provided" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET); // { id: user_id }
    req.userId = decoded.id; // <-- required by your routes/controllers
    next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
};
