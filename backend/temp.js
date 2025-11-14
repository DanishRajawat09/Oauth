// generateKeys.js
import fs from "fs";
import { generateKeyPairSync } from "crypto";

const { privateKey, publicKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
  publicKeyEncoding: {
    type: "spki",
    format: "pem"
  },
  privateKeyEncoding: {
    type: "pkcs8",
    format: "pem"
  }
});

const example = `PORT=8000
MONGODB_URL="mongodb+srv://network-rs-99:helloworld998877@cluster0.54wmcun.mongodb.net/code-editorDB"
JWT_SECRET="x5erc68tvE5CR6VTx5ecr6XE45Cx4e5c"
NODE_ENV="development"
SMTP_PORT=587
SMTP_USERNAME="rsnetwork98@gmail.com"
SMTP_PASSWORD="mtht dhed zkvh affp"
SMTP_HOST="smtp.gmail.com"
MAIL_FROM="rsnetwork98@gmail.com"`

fs.writeFileSync("keys/private.pem", privateKey);
fs.writeFileSync("keys/public.pem", publicKey);

console.log("Keys generated in /keys folder");
