const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    client: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    engineer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    kind: { type: String, enum: ["individual"], default: "individual" },
    status: {
      type: String,
      enum: ["new", "contacted", "confirmed", "in_progress", "done", "cancelled"],
      default: "new",
    },
    address: { type: String, required: true, trim: true, maxlength: 300 },
    location: {
      lat: { type: Number, min: -90, max: 90 },
      lng: { type: Number, min: -180, max: 180 },
    },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    adminNote: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

bookingSchema.index({ client: 1, createdAt: -1 });
bookingSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("Booking", bookingSchema);