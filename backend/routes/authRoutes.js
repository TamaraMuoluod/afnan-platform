const express = require("express");
const rateLimit = require("express-rate-limit");
const {
  registerEngineer,
  registerClient,
  login,
} = require("../controllers/authController");
const { requireAuth } = require("../middlewares/authMiddleware");
const User = require("../models/User");

const router = express.Router();

// تخمين الباسورد: 10 محاولات فقط كل 15 دقيقة من نفس الجهاز
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: { error: "TOO_MANY_ATTEMPTS" },
});

// حسابات وهمية: 20 تسجيل كل ساعة من نفس الجهاز
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  message: { error: "TOO_MANY_ATTEMPTS" },
});

router.post("/register/engineer", registerLimiter, registerEngineer);
router.post("/register/client", registerLimiter, registerClient);
router.post("/login", loginLimiter, login);

// حالة المستخدم الحالية من القاعدة (حتى يشوف المهندس الموافقة بدون ما يعيد الدخول)
router.get("/me", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("role status fullName");
    if (!user) return res.status(401).json({ error: "UNAUTHORIZED" });
    return res.json({
      user: {
        id: user._id,
        role: user.role,
        status: user.status,
        fullName: user.fullName,
      },
    });
  } catch {
    return res.status(500).json({ error: "SERVER_ERROR" });
  }
});

module.exports = router;