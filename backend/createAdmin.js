require("dotenv").config();
const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

async function main() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  const fullName = process.env.ADMIN_NAME || "Admin";
  const phone = process.env.ADMIN_PHONE || "0000000000";

  if (!email || password.length < 12) {
    console.error(
      "ADMIN_EMAIL or ADMIN_PASSWORD missing in .env (password must be 12+ characters)"
    );
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);

  const exists = await User.findOne({ email });
  if (exists) {
    console.log("Admin already exists");
  } else {
    await User.create({
      role: "admin",
      status: "approved",
      fullName,
      phone,
      email,
      passwordHash: await bcrypt.hash(password, 12),
    });
    console.log("Admin created");
  }

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Failed:", err.message);
  process.exit(1);
});