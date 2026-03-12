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

    // ===============================
    // Basic validation
    // ===============================
    if (!job_title || !organization_name) {
      return res.status(400).json({
        success: false,
        message: "Job title and organization name are required"
      });
    }

    // ===============================
    // Insert job
    // ===============================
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

    // ===============================
    // Success response
    // ===============================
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

exports.getJobs = async (req, res) => {
  try {
    // 1. Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    // 2. Date filters
    const { start_date, end_date, website_id } = req.query;


    let whereClause = "WHERE 1=1";
    const params = [];

    if (start_date) {
      whereClause += " AND start_date >= ?";
      params.push(start_date);
    }

    if (end_date) {
      whereClause += " AND start_date <= ?";
      params.push(end_date);
    }
    if (website_id) {
      whereClause += " AND website_id = ?";
      params.push(website_id);
    }

    // 3. Total count
    const [[countResult]] = await db.query(
      `
      SELECT COUNT(*) as total
      FROM jobs
      ${whereClause}
      `,
      params
    );

    const totalRecords = countResult.total;
    const totalPages = Math.ceil(totalRecords / limit);

    // 4. Fetch paginated data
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
      ORDER BY RAND()
      LIMIT ? OFFSET ?
      `,
      [...params, limit, offset]
    );

    // 5. Response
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



exports.getJobById = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Validate ID
    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job id"
      });
    }

    // 2. Fetch job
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

    // 3. Not found
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Job not found"
      });
    }

    // 4. Success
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
