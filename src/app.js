require("dotenv").config();
const express = require("express");
const cors    = require("cors");
const helmet  = require("helmet");
const morgan  = require("morgan");

const authRoutes     = require("./routes/auth.routes");
const jobRoutes      = require("./routes/jobs.routes");
const visitorsRoutes = require("./routes/visitors.routes");
const commentsRoutes = require("./routes/comments.routes");
const contactRoutes  = require("./routes/contact.routes");
const videosRoutes   = require("./routes/videos.routes"); // ← NEW

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Job Portal API is running 🚀");
});

app.get("/api/v1/health", (req, res) => {
  res.status(200).json({ status: "OK", message: "API is healthy" });
});

app.use("/api/v1/auth",     authRoutes);
app.use("/api/v1/jobs",     jobRoutes);
app.use("/api/v1/visitors", visitorsRoutes);
app.use("/api/v1/comments", commentsRoutes);
app.use("/api/v1/contact",  contactRoutes);
app.use("/api/v1/videos",   videosRoutes);  // ← NEW

module.exports = app;