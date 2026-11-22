const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// القيم المسموحة حالياً (نفس الخيارات المفعّلة بالفرونت)
const ACTIVE_GOVERNORATES = ["anbar"];
const ANBAR_AREAS = [
  "ramadi", "hit", "fallujah", "ana", "haditha", "rutba",
  "qaim", "rawa", "khalidiyah", "amiriyah", "karma", "zangora",
];
const ACTIVE_SPECIALIZATIONS = {
  agri: ["farms", "fields", "gardens", "plantDiseases", "irrigation", "soil", "afforestation"],
};

const isStr = (v) => typeof v === "string";
const clean = (v) => (isStr(v) ? v.trim() : "");

// يستخدم لمقارنة وهمية حتى ما يعرف المخترق إذا الإيميل موجود من سرعة الرد
const DUMMY_HASH = bcrypt.hashSync("dummy-password-for-timing", 12);

function validateCommon(body) {
  const fullName = clean(body.fullName);
  const phone = clean(body.phone).replace(/[\s-]/g, "");
  const email = clean(body.email).toLowerCase();
  const password = isStr(body.password) ? body.password : "";
  const birthDate = new Date(clean(body.birthDate));
  const governorate = clean(body.governorate);
  const area = clean(body.area);

  if (fullName.length > 120 || fullName.split(/\s+/).length < 3)
    return { error: "INVALID_NAME" };
  if (!/^\+?[0-9]{8,15}$/.test(phone)) return { error: "INVALID_PHONE" };
  if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { error: "INVALID_EMAIL" };
  if (password.length < 8 || password.length > 100)
    return { error: "WEAK_PASSWORD" };
  if (
    Number.isNaN(birthDate.getTime()) ||
    birthDate.getFullYear() < 1940 ||
    birthDate.getFullYear() > 2011
  )
    return { error: "INVALID_BIRTHDATE" };
  if (!ACTIVE_GOVERNORATES.includes(governorate))
    return { error: "INVALID_GOVERNORATE" };
  if (!ANBAR_AREAS.includes(area)) return { error: "INVALID_AREA" };

  return {
    data: { fullName, phone, email, birthDate, governorate, area },
    password,
  };
}

function makeRegister(role) {
  return async (req, res) => {
    try {
      const body = req.body || {};
      const result = validateCommon(body);
      if (result.error) return res.status(400).json({ error: result.error });

      const doc = { ...result.data, role };

      if (role === "engineer") {
        const specialization = clean(body.specialization);
        const sub = clean(body.subSpecialization);
        const experience = Number(body.experience);
        const about = clean(body.about);

        if (!ACTIVE_SPECIALIZATIONS[specialization])
          return res.status(400).json({ error: "INVALID_SPECIALIZATION" });
        if (!ACTIVE_SPECIALIZATIONS[specialization].includes(sub))
          return res.status(400).json({ error: "INVALID_SUBSPECIALIZATION" });
        if (!Number.isFinite(experience) || experience < 0 || experience > 60)
          return res.status(400).json({ error: "INVALID_EXPERIENCE" });
        if (about.length > 1000)
          return res.status(400).json({ error: "INVALID_ABOUT" });

        Object.assign(doc, {
          specialization,
          subSpecialization: sub,
          experience,
          about,
          status: "pending",
        });
      } else {
        const address = clean(body.address);
        if (address.length < 5 || address.length > 300)
          return res.status(400).json({ error: "INVALID_ADDRESS" });
        Object.assign(doc, { address, status: "approved" });
      }

      doc.passwordHash = await bcrypt.hash(result.password, 12);
      await User.create(doc);

      return res.status(201).json({ ok: true, status: doc.status });
    } catch (err) {
      if (err && err.code === 11000)
        return res.status(409).json({ error: "EMAIL_EXISTS" });
      console.error("Register error:", err.message);
      return res.status(500).json({ error: "SERVER_ERROR" });
    }
  };
}

async function login(req, res) {
  try {
    const email = clean(req.body && req.body.email).toLowerCase();
    const password =
      req.body && isStr(req.body.password) ? req.body.password : "";

    const user = email
      ? await User.findOne({ email }).select("+passwordHash")
      : null;

    const ok = await bcrypt.compare(
      password,
      user ? user.passwordHash : DUMMY_HASH
    );
    if (!user || !ok) return res.status(401).json({ error: "INVALID_CREDENTIALS" });
    if (user.status === "suspended")
      return res.status(403).json({ error: "ACCOUNT_SUSPENDED" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      token,
      user: {
        id: user._id,
        role: user.role,
        status: user.status,
        fullName: user.fullName,
      },
    });
  } catch (err) {
    console.error("Login error:", err.message);
    return res.status(500).json({ error: "SERVER_ERROR" });
  }
}

module.exports = {
  registerEngineer: makeRegister("engineer"),
  registerClient: makeRegister("client"),
  login,
};