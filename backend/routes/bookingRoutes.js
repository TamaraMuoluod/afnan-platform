const express = require("express");
const rateLimit = require("express-rate-limit");
const { requireAuth, requireRole } = require("../middlewares/authMiddleware");
const {
  createBooking,
  listMine,
  listAssigned,
} = require("../controllers/bookingController");

const router = express.Router();

// منع إغراق الإدارة بطلبات وهمية: 10 طلبات بالساعة من نفس الجهاز
const bookingLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  message: { error: "TOO_MANY_ATTEMPTS" },
});

router.use(requireAuth);

router.post("/", requireRole("client"), bookingLimiter, createBooking);
router.get("/mine", requireRole("client"), listMine);
router.get("/assigned", requireRole("engineer"), listAssigned);

module.exports = router;