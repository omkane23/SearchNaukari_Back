const express = require("express");
const router = express.Router();
const contactController = require("../controllers/contact.controller");

// Submit contact form
router.post("/", contactController.submitContactForm);

// Get all submissions (admin)
router.get("/submissions", contactController.getAllContactSubmissions);

module.exports = router;
