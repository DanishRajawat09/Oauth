import mongoose from "mongoose";

const AuthCodeSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  clientId: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  redirectUri: String,
  codeChallenge: String,
  codeChallengeMethod: String,
  scope: String,
  expiresAt: Date
});

export default mongoose.model("AuthCode", AuthCodeSchema);
