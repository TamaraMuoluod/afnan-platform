const jwt = require("jsonwebtoken");
const User = require("../models/User");

async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: "UNAUTHORIZED" });

    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });

    const user = await User.findById(payload.id).select("role status");
    if (!user || user.status === "suspended")
      return res.status(401).json({ error: "UNAUTHORIZED" });

    req.user = {
      id: user._id.toString(),
      role: user.role,
      status: user.status,
    };
    next();
  } catch {
    return res.status(401).json({ error: "UNAUTHORIZED" });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role))
      return res.status(403).json({ error: "FORBIDDEN" });
    next();
  };
}

module.exports = { requireAuth, requireRole };