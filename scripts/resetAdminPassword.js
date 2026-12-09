import "dotenv/config";

import bcrypt from "bcryptjs";

import connectDB from "../config/db.js";
import Admin from "../models/Admin.js";

const email = process.argv[2];
const newPassword = process.argv[3];

if (!email || !newPassword) {
  console.error("Usage: node scripts/resetAdminPassword.js email newPassword");
  process.exit(1);
}

if (newPassword.length < 12) {
  console.error("Password must be at least 12 characters long.");
  process.exit(1);
}

try {
  await connectDB();

  const normalizedEmail = email.toLowerCase().trim();

  const admin = await Admin.findOne({
    email: normalizedEmail,
  });

  if (!admin) {
    console.error("No admin account found with this email.");
    process.exit(1);
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);

  admin.password = hashedPassword;

  await admin.save();

  console.log("Admin password reset successfully.");
  console.log(`Admin email: ${admin.email}`);

  process.exit(0);
} catch (error) {
  console.error("Failed to reset admin password:", error.message);
  process.exit(1);
}
