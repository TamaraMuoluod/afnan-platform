const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ["engineer", "client", "admin"],
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "suspended"],
      default: "approved",
    },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    birthDate: { type: Date },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true, select: false },
    governorate: { type: String, trim: true },
    area: { type: String, trim: true },
    address: { type: String, trim: true, maxlength: 300 },
    specialization: { type: String, trim: true },
    subSpecialization: { type: String, trim: true },
    experience: { type: Number, min: 0, max: 60 },
    about: { type: String, trim: true, maxlength: 1000 },
    photoUrl: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);