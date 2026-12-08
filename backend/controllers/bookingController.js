const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const User = require("../models/User");

const STATUSES = ["new", "contacted", "confirmed", "in_progress", "done", "cancelled"];
const isStr = (v) => typeof v === "string";
const clean = (v) => (isStr(v) ? v.trim() : "");

// العميل يرسل طلباً لمهندس معتمد
async function createBooking(req, res) {
  try {
    const body = req.body || {};
    const engineerId = clean(body.engineerId);
    const address = clean(body.address);
    const description = clean(body.description);

    if (!mongoose.isValidObjectId(engineerId))
      return res.status(400).json({ error: "INVALID_REQUEST" });
    if (address.length < 5 || address.length > 300)
      return res.status(400).json({ error: "INVALID_ADDRESS" });
    if (description.length < 5 || description.length > 1000)
      return res.status(400).json({ error: "INVALID_DESCRIPTION" });

    let location;
    if (body.location !== undefined && body.location !== null) {
      const lat = Number(body.location.lat);
      const lng = Number(body.location.lng);
      if (
        !Number.isFinite(lat) || !Number.isFinite(lng) ||
        lat < -90 || lat > 90 || lng < -180 || lng > 180
      )
        return res.status(400).json({ error: "INVALID_LOCATION" });
      location = { lat, lng };
    }

    const engineer = await User.findOne({
      _id: engineerId,
      role: "engineer",
      status: "approved",
    }).select("_id");
    if (!engineer) return res.status(404).json({ error: "ENGINEER_UNAVAILABLE" });

    const doc = await Booking.create({
      client: req.user.id, // من البطاقة، مو من اللي يرسله المستخدم
      engineer: engineer._id,
      address,
      description,
      ...(location ? { location } : {}),
    });

    return res.status(201).json({ ok: true, id: doc._id });
  } catch (err) {
    console.error("createBooking error:", err.message);
    return res.status(500).json({ error: "SERVER_ERROR" });
  }
}

// العميل يشوف طلباته هو فقط
async function listMine(req, res) {
  try {
    const bookings = await Booking.find({ client: req.user.id })
      .sort({ createdAt: -1 })
      .limit(100)
      .select("status address description createdAt engineer")
      .populate("engineer", "fullName specialization subSpecialization area");
    return res.json({ bookings });
  } catch (err) {
    console.error("listMine error:", err.message);
    return res.status(500).json({ error: "SERVER_ERROR" });
  }
}

// المهندس يشوف الطلبات اللي أكدتها الإدارة له فقط (وهنا يظهر له رقم العميل)
async function listAssigned(req, res) {
  try {
    if (req.user.status !== "approved")
      return res.status(403).json({ error: "FORBIDDEN" });

    const bookings = await Booking.find({
      engineer: req.user.id,
      status: { $in: ["confirmed", "in_progress", "done"] },
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .select("status address location description createdAt client")
      .populate("client", "fullName phone");
    return res.json({ bookings });
  } catch (err) {
    console.error("listAssigned error:", err.message);
    return res.status(500).json({ error: "SERVER_ERROR" });
  }
}

// الإدارة: كل الطلبات مع بيانات الطرفين
async function adminList(req, res) {
  try {
    const filter = {};
    if (req.query.status !== undefined) {
      if (!STATUSES.includes(req.query.status))
        return res.status(400).json({ error: "INVALID_QUERY" });
      filter.status = req.query.status;
    }

    const bookings = await Booking.find(filter)
      .sort({ createdAt: -1 })
      .limit(200)
      .populate("client", "fullName phone email")
      .populate("engineer", "fullName phone specialization subSpecialization");
    return res.json({ bookings });
  } catch (err) {
    console.error("adminList error:", err.message);
    return res.status(500).json({ error: "SERVER_ERROR" });
  }
}

// الإدارة: تغيّر حالة الطلب وتكتب ملاحظة خاصة
async function adminUpdate(req, res) {
  try {
    const { id } = req.params;
    const body = req.body || {};
    const update = {};

    if (!mongoose.isValidObjectId(id))
      return res.status(400).json({ error: "INVALID_REQUEST" });

    if (body.status !== undefined) {
      if (!STATUSES.includes(body.status))
        return res.status(400).json({ error: "INVALID_REQUEST" });
      update.status = body.status;
    }
    if (body.adminNote !== undefined) {
      const note = clean(body.adminNote);
      if (note.length > 500) return res.status(400).json({ error: "INVALID_REQUEST" });
      update.adminNote = note;
    }
    if (Object.keys(update).length === 0)
      return res.status(400).json({ error: "INVALID_REQUEST" });

    const result = await Booking.updateOne({ _id: id }, { $set: update });
    if (result.matchedCount === 0) return res.status(404).json({ error: "NOT_FOUND" });
    return res.json({ ok: true });
  } catch (err) {
    console.error("adminUpdate error:", err.message);
    return res.status(500).json({ error: "SERVER_ERROR" });
  }
}

module.exports = { createBooking, listMine, listAssigned, adminList, adminUpdate };