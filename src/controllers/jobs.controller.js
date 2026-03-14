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
      upload_file
    } = req.body;

    // Basic validation
    if (!job_title || !organization_name) {
      return res.status(400).json({
        success: false,
        message: "Job title and organization name are required"
      });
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
        created_at,
        updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
      `,
      [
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
        upload_file
      ]
    );

    res.status(201).json({
      success: true,
      message: "Job created successfully",
      job_id: result.insertId
    });

  } catch (error) {
    console.error("Save Job Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to save job"
    });
  }
};


// ============================================
// GET ACTIVE JOBS (FILTER EXPIRED JOBS)
// ============================================
exports.getJobs = async (req, res) => {
  try {

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 1000;
    const offset = (page - 1) * limit;

    const { start_date, end_date, website_id } = req.query;

    // Default filter: only show active jobs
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

    // Count total records
    const [[countResult]] = await db.query(
      `SELECT COUNT(*) AS total FROM jobs ${whereClause}`,
      params
    );

    const totalRecords = countResult.total;
    const totalPages = Math.ceil(totalRecords / limit);

    // Fetch jobs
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
        total_pages: totalPages,
        has_next_page: page < totalPages,
        has_prev_page: page > 1
      }
    });

  } catch (error) {
    console.error("Get Jobs Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch jobs"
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
        message: "Invalid job id"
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
        message: "Job not found"
      });
    }

    res.status(200).json({
      success: true,
      data: rows[0]
    });

  } catch (error) {
    console.error("Get Job By ID Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch job details"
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
        message: "Invalid job id"
      });
    }

    const [result] = await db.query(
      `DELETE FROM jobs WHERE id = ?`,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Job not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Job deleted successfully"
    });

  } catch (error) {

    console.error("Delete Job Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete job"
    });

  }
};