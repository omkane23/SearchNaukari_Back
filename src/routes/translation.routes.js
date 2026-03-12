const express = require("express");
const router = express.Router();
const translationController = require("../controllers/translation.controller");

// Translate single text
router.post("/text", translationController.translateText);

// Translate job data (batch)
router.post("/jobs", translationController.translateJobData);

module.exports = router;
