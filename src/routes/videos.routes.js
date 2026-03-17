const express = require("express");
const router  = express.Router();
const videosController = require("../controllers/videos.controller");

// Public — no login needed
router.get("/active", videosController.getActiveVideos);

// Admin — protected by token in frontend
router.get("/",              videosController.getAllVideos);
router.post("/",             videosController.addVideo);
router.put("/:id",           videosController.updateVideo);   // ← NEW: edit all 4 fields
router.patch("/:id/toggle",  videosController.toggleVideo);
router.delete("/:id",        videosController.deleteVideo);

module.exports = router;