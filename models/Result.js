const mongoose = require("mongoose");

const resultSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  imageUrl: String,
  disease: String,
  confidence: Object,
  need_action : Boolean,
}, { timestamps: true });

module.exports = mongoose.model("Result", resultSchema);