const express = require("express");
const router = express.Router();
const jobsController = require("../controllers/jobs.controller");

// Job list
router.get("/", jobsController.getJobs);

// Job details
router.get("/:id", jobsController.getJobById);

// Job list
router.post("/save-job", jobsController.saveJob);

router.delete("/:id", jobsController.deleteJob);
router.put("/:id", jobsController.updateJob);



module.exports = router;
