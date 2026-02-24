import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import path from "path";
import { fileURLToPath } from "url";

import User from "./models/user.js";
import Task from "./models/task.js";
import auth from "./middleware/auth.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Serve static files from client directory (for Vite dev server assets)
app.use(express.static(path.join(__dirname, "../client")));
app.use(express.json());

// MongoDB Connection with better error handling
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 10000,
    });
    console.log("MongoDB connected successfully");
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    console.log("\n=== MongoDB Connection Failed ===");
    console.log("Please ensure MongoDB is running:");
    console.log("  1. Start MongoDB service");
    console.log("  2. Or run: mongod --dbpath /path/to/your/data");
    console.log("  3. Check if port 27017 is accessible");
    console.log("=================================\n");
    process.exit(1);
  }
};

// Serve the main page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../client", "index.html"));
});

// API status endpoint
app.get("/api", (req, res) => {
  res.json({
    status: "API Running",
    version: "1.0.0",
    mongodb:
      mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

app.get("/protected", auth, (req, res) => {
  res.json({
    message: "Access granted",
    user: req.user,
  });
});

app.post("/register", async (req, res) => {
  try {
    // Check MongoDB connection
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        error: "Database not connected",
        details: "MongoDB is not available. Please check server logs.",
      });
    }

    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res
        .status(400)
        .json({ error: "Username and password are required" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ error: "Password must be at least 6 characters" });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ error: "Username already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      username,
      password: hashedPassword,
    });

    await user.save();

    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    console.error("Registration error:", error);
    res
      .status(500)
      .json({ error: "Registration failed", details: error.message });
  }
});

app.post("/login", async (req, res) => {
  try {
    // Check MongoDB connection
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        error: "Database not connected",
        details: "MongoDB is not available. Please check server logs.",
      });
    }

    const { username, password } = req.body;

    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res.json({ token });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Login failed", details: error.message });
  }
});

// ============ Task API Endpoints ============

// Get all tasks for authenticated user
app.get("/tasks", auth, async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user.userId }).sort({
      createdAt: -1,
    });
    res.json(tasks);
  } catch (error) {
    console.error("Get tasks error:", error);
    res
      .status(500)
      .json({ error: "Failed to fetch tasks", details: error.message });
  }
});

// Create a new task
app.post("/tasks", auth, async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ error: "Task text is required" });
    }

    const task = new Task({
      userId: req.user.userId,
      text: text.trim(),
    });

    await task.save();
    res.status(201).json(task);
  } catch (error) {
    console.error("Create task error:", error);
    res
      .status(500)
      .json({ error: "Failed to create task", details: error.message });
  }
});

// Update a task (toggle completion)
app.put("/tasks/:id", auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { completed, text } = req.body;

    const task = await Task.findOne({ _id: id, userId: req.user.userId });

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    if (completed !== undefined) {
      task.completed = completed;
    }
    if (text !== undefined) {
      task.text = text.trim();
    }

    await task.save();
    res.json(task);
  } catch (error) {
    console.error("Update task error:", error);
    res
      .status(500)
      .json({ error: "Failed to update task", details: error.message });
  }
});

// Delete a task
app.delete("/tasks/:id", auth, async (req, res) => {
  try {
    const { id } = req.params;

    const task = await Task.findOneAndDelete({
      _id: id,
      userId: req.user.userId,
    });

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    console.error("Delete task error:", error);
    res
      .status(500)
      .json({ error: "Failed to delete task", details: error.message });
  }
});

// Start server only after MongoDB connection
const startServer = async () => {
  await connectDB();
  app.listen(process.env.PORT, () =>
    console.log(`Server running on port ${process.env.PORT}`),
  );
};

startServer();
