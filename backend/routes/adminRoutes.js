const express = require("express");
const { requireAuth, requireRole } = require("../middlewares/authMiddleware");
const { listUsers, setStatus } = require("../controllers/adminController");
const { adminList, adminUpdate } = require("../controllers/bookingController");

const router = express.Router();

// كل مسار هنا يحتاج بطاقة دخول صحيحة، ودور إدمن فقط
router.use(requireAuth, requireRole("admin"));

router.get("/users", listUsers);
router.patch("/users/:id/status", setStatus);

router.get("/bookings", adminList);
router.patch("/bookings/:id", adminUpdate);

module.exports = router;