const express = require("express");
const router = express.Router();
const visitorsController = require("../controllers/visitors.controller");

// Register a visitor
router.post("/register", visitorsController.registerVisitor);

// Get visitor by email
router.get("/:email", visitorsController.getVisitor);

module.exports = router;
