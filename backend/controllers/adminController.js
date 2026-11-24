const mongoose = require("mongoose");
const User = require("../models/User");

const STATUSES = ["pending", "approved", "suspended"];
const ROLES = ["engineer", "client"];

// يعرض المستخدمين حسب الدور والحالة (الافتراضي: المهندسون قيد المراجعة)
async function listUsers(req, res) {
  try {
    const role = typeof req.query.role === "string" ? req.query.role : "engineer";
    const status = typeof req.query.status === "string" ? req.query.status : "pending";
    if (!ROLES.includes(role) || !STATUSES.includes(status))
      return res.status(400).json({ error: "INVALID_QUERY" });

    const users = await User.find({ role, status })
      .select("-__v")
      .sort({ createdAt: -1 })
      .limit(200);

    return res.json({ users });
  } catch (err) {
    console.error("listUsers error:", err.message);
    return res.status(500).json({ error: "SERVER_ERROR" });
  }
}

// يغيّر حالة حساب: موافقة أو إيقاف أو إرجاع للمراجعة
async function setStatus(req, res) {
  try {
    const { id } = req.params;
    const status =
      req.body && typeof req.body.status === "string" ? req.body.status : "";

    if (!mongoose.isValidObjectId(id) || !STATUSES.includes(status))
      return res.status(400).json({ error: "INVALID_REQUEST" });

    const user = await User.findById(id).select("role");
    if (!user) return res.status(404).json({ error: "NOT_FOUND" });
    if (user.role === "admin") return res.status(403).json({ error: "FORBIDDEN" });

    await User.updateOne({ _id: id }, { $set: { status } });
    return res.json({ ok: true, status });
  } catch (err) {
    console.error("setStatus error:", err.message);
    return res.status(500).json({ error: "SERVER_ERROR" });
  }
}

module.exports = { listUsers, setStatus };