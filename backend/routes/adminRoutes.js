const express = require("express");
const { requireAuth, requireRole } = require("../middlewares/authMiddleware");
const { listUsers, setStatus } = require("../controllers/adminController");

const router = express.Router();

// كل مسار هنا يحتاج بطاقة دخول صحيحة، ودور إدمن فقط
router.use(requireAuth, requireRole("admin"));

router.get("/users", listUsers);
router.patch("/users/:id/status", setStatus);

module.exports = router;