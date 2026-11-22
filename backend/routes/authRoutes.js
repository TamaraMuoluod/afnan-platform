const express = require("express");
const rateLimit = require("express-rate-limit");
const {
  registerEngineer,
  registerClient,
  login,
} = require("../controllers/authController");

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

module.exports = router;