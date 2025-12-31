import "dotenv/config";
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import { callOllama } from "./providers.js";

// 🔥 CONNECT TO MONGODB FIRST
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/viora-ai";

await mongoose.connect(MONGO_URI);
console.log("✅ Connected to MongoDB");

// ✅ IMPORT MODELS AFTER CONNECTION
import { User, Thread } from "./models.js";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "change_this_secret";


const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || "60000", 10),
  max: parseInt(process.env.RATE_LIMIT_MAX || "60", 10),
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api/", limiter);

function attachUser(req, res, next) {
  const auth = req.headers.authorization || "";
  if (auth.startsWith("Bearer ")) {
    const token = auth.slice(7);
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
    } catch (err) {
    }
  }
  next();
}
app.use(attachUser);

function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: "Login required" });
  }
  next();
}


function createToken(user) {
  return jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, {
    expiresIn: "7d",
  });
}


app.get("/", (req, res) => {
  res.send("Viora-AI Backend — use /api/chat, /api/thread, /api/auth/*");
});

// ===== AUTH ROUTES =====

// Register
app.post("/api/auth/register", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: "email and password are required" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ error: "Email already registered" });
    }

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ email, passwordHash: hash });

    const token = createToken(user);
    res.json({ token, user: { id: user._id, email: user.email } });
  } catch (err) {
    console.error("register error:", err);
    res.status(500).json({ error: "Internal error" });
  }
});

// Login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: "email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });

    const token = createToken(user);
    res.json({ token, user: { id: user._id, email: user.email } });
  } catch (err) {
    console.error("login error:", err);
    res.status(500).json({ error: "Internal error" });
  }
});


// Get current user
app.get("/api/auth/me", async (req, res) => {
  if (!req.user) return res.status(401).json({ error: "Not authenticated" });
  const user = await User.findById(req.user.id).select("_id email");
  res.json({ id: user._id, email: user.email });
});

// post req //

app.post("/api/chat", async (req, res) => {
  try {
    const { prompt, threadId } = req.body;
    if (!prompt) return res.status(400).json({ error: "Prompt required" });

    let thread = null;

    if (threadId && mongoose.Types.ObjectId.isValid(threadId)) {
      thread = await Thread.findById(threadId);
    }

    if (!thread) {
      thread = await Thread.create({
      title: prompt.length > 40 
      ? prompt.slice(0, 40) + "..."
      : prompt,
      // title: `Chat ${new Date().toLocaleTimeString()}`,
        messages: [],
      });
    }

    thread.messages.push({ role: "user", content: prompt });

    const { outputText } = await callOllama(prompt);

    thread.messages.push({ role: "assistant", content: outputText });

    await thread.save();

    res.json({
      output: outputText,
      threadId: thread._id.toString(),
    });
  } catch (err) {
    console.error("CHAT ERROR:", err);
    res.status(500).json({ error: "Chat failed" });
  }
});




// GET ALL THREADS (for sidebar)
app.get("/api/threads", async (req, res) => {
  try {
    const threads = await Thread.find({})
      .sort({ createdAt: -1 })
      .select("_id title createdAt");

    res.json(threads);
  } catch (err) {
    console.error("fetch threads error:", err);
    res.status(500).json({ error: "Failed to fetch threads" });
  }
});



app.get("/api/thread/:id", async (req, res) => {
  try {
    const thread = await Thread.findById(req.params.id);
    if (!thread) {
      return res.status(404).json({ error: "Thread not found" });
    }

    // 🔧 Return messages only (frontend already knows id)
    res.json({
      messages: thread.messages,
    });
  } catch (err) {
    console.error("get thread error:", err);
    res.status(500).json({ error: "Internal error" });
  }
});


// delete route //
app.delete("/api/thread/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // 🛑 STOP invalid ObjectId here
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid thread id" });
    }

    await Thread.findByIdAndDelete(id);
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/thread/:id error:", err);
    res.status(500).json({ error: "Internal error" });
  }
});



app.listen(PORT, () =>
  console.log(`Viora-AI (Ollama + MongoDB) backend listening on port ${PORT}`)
);
