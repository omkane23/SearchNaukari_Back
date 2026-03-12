const express = require("express");
const router = express.Router();
const commentsController = require("../controllers/comments.controller");

// Create a comment
router.post("/", commentsController.createComment);

// Get comments for a job
router.get("/:job_id", commentsController.getComments);

module.exports = router;
