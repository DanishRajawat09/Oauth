import mongoose from "mongoose";

const TokenSchema = new mongoose.Schema({
  accessToken: { type: String, unique: true },
  refreshToken: { type: String, unique: true },
  clientId: String,
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  scope: String,
  expiresAt: Date
});

export default mongoose.model("Token", TokenSchema);
