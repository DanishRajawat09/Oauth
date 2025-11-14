import mongoose from "mongoose";

const oauthClientSchema = new mongoose.Schema({
  clientId: {
    type: String,
    unique: true,
    required: true,
  },
  clientSecret: {
    type: String,
    required: function () {
      return !this.isPublic;
    },
  },
  redirectUris: {
    type: [String],
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  logo: {
    type: String,
    default: "",
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true,
  },
  isPublic: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

oauthClientSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

const OAuthClient = mongoose.model("OAuthClient", oauthClientSchema);

export default OAuthClient;