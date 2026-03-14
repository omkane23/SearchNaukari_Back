const express = require("express");
const router  = express.Router();
const videosController = require("../controllers/videos.controller");
 
// Public — anyone can fetch active videos (for the public job portal)
router.get("/active", videosController.getActiveVideos);
 
// Admin — requires login (protected by your token in frontend)
router.get("/",          videosController.getAllVideos);
router.post("/",         videosController.addVideo);
router.patch("/:id/toggle", videosController.toggleVideo);
router.delete("/:id",    videosController.deleteVideo);
 
module.exports = router;