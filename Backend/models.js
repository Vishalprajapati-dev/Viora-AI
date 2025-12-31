// models.js
import mongoose from "mongoose";

/* =======================
   USER SCHEMA
======================= */
const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);

/* =======================
   THREAD SCHEMA  ✅ FIXED
======================= */
const threadSchema = new mongoose.Schema(
  {
    title: { type: String },
    messages: [
      {
        role: { type: String, enum: ["user", "assistant"], required: true },
        content: { type: String, required: true },
      },
    ],
  },
  { timestamps: true }
);

export const Thread = mongoose.model("Thread", threadSchema);
