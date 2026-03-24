const db = require("../config/db");

// ============================================
// SAVE JOB
// ============================================
exports.saveJob = async (req, res) => {
  try {
    const {
      website_id,
      api_job_id,
      job_title,
      job_role,
      job_description,
      organization_name,
      job_category,
      job_type,
      job_status,
      location,
      qualification,
      age_limit,
      total_vacancies,
      start_date,
      last_date,
      apply_link,
      source_website,
      upload_file,
    } = req.body;

    // Basic validation
    if (!job_title || !organization_name) {
      return res.status(400).json({
        success: false,
        message: "Job title and organization name are required",
      });
    }

    // ✅ FIX: DB has json_valid() constraint on upload_file
    // So we must save it as valid JSON string e.g. {"doc_1": "https://..."}
    // If empty/null → save null. If plain URL → wrap as JSON.
    let uploadFileValue = null;
    if (upload_file && upload_file.trim() !== "") {
      try {
        // Already valid JSON? Save as-is
        JSON.parse(upload_file);
        uploadFileValue = upload_file;
      } catch {
        // Plain URL → wrap as JSON object
        uploadFileValue = JSON.stringify({ doc_1: upload_file.trim() });
      }
    }

    const [result] = await db.query(
      `
      INSERT INTO jobs (
        website_id,
        api_job_id,
        job_title,
        job_role,
        job_description,
        organization_name,
        job_category,
        job_type,
        job_status,
        location,
        qualification,
        age_limit,
        total_vacancies,
        start_date,
        last_date,
        apply_link,
        source_website,
        upload_file,
        ismanual,
        created_at,
        updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, NOW(), NOW())
      `,
      [
        website_id     || null,
        api_job_id     || null,
        job_title,
        job_role       || null,
        job_description|| null,
        organization_name,
        job_category   || null,
        job_type       || null,
        job_status     || "Active",
        location       || null,
        qualification  || null,
        age_limit      || null,
        total_vacancies|| null,
        start_date     || null,
        last_date      || null,
        apply_link     || null,
        source_website || null,
        uploadFileValue,          // ✅ always valid JSON or null
      ]
    );

    res.status(201).json({
      success: true,
      message: "Job created successfully",
      job_id: result.insertId,
    });

  } catch (error) {
    console.error("Save Job Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to save job",
      error: error.message,   // ✅ helpful for debugging
    });
  }
};


// ============================================
// GET ACTIVE JOBS (FILTER EXPIRED JOBS)
// ============================================
exports.getJobs = async (req, res) => {
  try {
    const page   = parseInt(req.query.page)  || 1;
    const limit  = parseInt(req.query.limit) || 1000;
    const offset = (page - 1) * limit;

    const { start_date, end_date, website_id } = req.query;

    let whereClause = "WHERE last_date >= CURDATE()";
    const params = [];

    if (start_date) {
      whereClause += " AND start_date >= ?";
      params.push(start_date);
    }
    if (end_date) {
      whereClause += " AND last_date <= ?";
      params.push(end_date);
    }
    if (website_id) {
      whereClause += " AND website_id = ?";
      params.push(website_id);
    }

    const [[countResult]] = await db.query(
      `SELECT COUNT(*) AS total FROM jobs ${whereClause}`,
      params
    );

    const totalRecords = countResult.total;
    const totalPages   = Math.ceil(totalRecords / limit);

    const [jobs] = await db.query(
      `
      SELECT
        id,
        website_id,
        api_job_id,
        job_title,
        job_role,
        organization_name,
        job_category,
        job_status,
        job_type,
        location,
        qualification,
        start_date,
        last_date,
        created_at,
        updated_at
      FROM jobs
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
      `,
      [...params, limit, offset]
    );

    res.status(200).json({
      success: true,
      data: jobs,
      meta: {
        page,
        limit,
        total_records: totalRecords,
        total_pages:   totalPages,
        has_next_page: page < totalPages,
        has_prev_page: page > 1,
      },
    });

  } catch (error) {
    console.error("Get Jobs Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch jobs",
    });
  }
};


// ============================================
// GET JOB BY ID
// ============================================
exports.getJobById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job id",
      });
    }

    const [rows] = await db.query(
      `
      SELECT
        id,
        website_id,
        api_job_id,
        job_title,
        job_role,
        job_description,
        organization_name,
        job_category,
        job_type,
        job_status,
        location,
        qualification,
        age_limit,
        total_vacancies,
        start_date,
        last_date,
        apply_link,
        source_website,
        upload_file,
        ismanual,
        created_at,
        updated_at
      FROM jobs
      WHERE id = ?
      LIMIT 1
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    const job = rows[0];

    // ✅ FIX: Parse upload_file JSON and extract first URL as a plain string
    // So JobDetail.jsx gets a simple URL string instead of raw JSON
    if (job.upload_file) {
      try {
        const parsed = JSON.parse(job.upload_file);
        // Get the first URL value from the JSON object
        const firstUrl = Object.values(parsed)[0] || null;
        job.upload_file = firstUrl;
      } catch {
        // Already a plain string — leave as-is
      }
    }

    res.status(200).json({
      success: true,
      data: job,
    });

  } catch (error) {
    console.error("Get Job By ID Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch job details",
    });
  }
};


// ============================================
// DELETE JOB
// ============================================
exports.deleteJob = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job id",
      });
    }

    const [result] = await db.query(
      `DELETE FROM jobs WHERE id = ?`,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Job deleted successfully",
    });

  } catch (error) {
    console.error("Delete Job Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete job",
    });
  }
};
// ✅ ADD THIS to jobs.controller.js

exports.updateJob = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id || isNaN(id)) {
      return res.status(400).json({ success: false, message: "Invalid job id" });
    }

    const {
      website_id, job_title, job_role, job_description,
      organization_name, job_category, job_type, job_status,
      location, qualification, age_limit, total_vacancies,
      start_date, last_date, apply_link, source_website, upload_file,
    } = req.body;

    if (!job_title || !organization_name) {
      return res.status(400).json({ success: false, message: "Job title and organization name are required" });
    }

    // ✅ Wrap upload_file as valid JSON (DB constraint: json_valid)
    let uploadFileValue = null;
    if (upload_file && upload_file.trim() !== "") {
      try {
        JSON.parse(upload_file);
        uploadFileValue = upload_file;
      } catch {
        uploadFileValue = JSON.stringify({ doc_1: upload_file.trim() });
      }
    }

    const [result] = await db.query(
      `UPDATE jobs SET
        website_id = ?, job_title = ?, job_role = ?, job_description = ?,
        organization_name = ?, job_category = ?, job_type = ?, job_status = ?,
        location = ?, qualification = ?, age_limit = ?, total_vacancies = ?,
        start_date = ?, last_date = ?, apply_link = ?, source_website = ?,
        upload_file = ?, updated_at = NOW()
       WHERE id = ?`,
      [
        website_id || null, job_title, job_role || null, job_description || null,
        organization_name, job_category || null, job_type || null, job_status || "Active",
        location || null, qualification || null, age_limit || null, total_vacancies || null,
        start_date || null, last_date || null, apply_link || null, source_website || null,
        uploadFileValue, id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    res.status(200).json({ success: true, message: "Job updated successfully" });

  } catch (error) {
    console.error("Update Job Error:", error);
    res.status(500).json({ success: false, message: "Failed to update job", error: error.message });
  }
};