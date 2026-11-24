const User = require("../models/User");

const SAFE_VALUE = /^[a-zA-Z]{1,40}$/;
const FILTERS = ["governorate", "area", "specialization", "subSpecialization"];

// القائمة العامة: المهندسون المعتمدون فقط، وبيانات عامة فقط
async function listApprovedEngineers(req, res) {
  try {
    const filter = { role: "engineer", status: "approved" };

    for (const key of FILTERS) {
      const value = req.query[key];
      if (value === undefined || value === "all") continue;
      if (typeof value !== "string" || !SAFE_VALUE.test(value))
        return res.status(400).json({ error: "INVALID_QUERY" });
      filter[key] = value;
    }

    const engineers = await User.find(filter)
      .select(
        "fullName governorate area specialization subSpecialization experience about photoUrl"
      )
      .sort({ createdAt: -1 })
      .limit(100);

    return res.json({ engineers });
  } catch (err) {
    console.error("listApprovedEngineers error:", err.message);
    return res.status(500).json({ error: "SERVER_ERROR" });
  }
}

module.exports = { listApprovedEngineers };