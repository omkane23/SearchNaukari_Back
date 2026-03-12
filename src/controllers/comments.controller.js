const db = require("../config/db");

// Create a comment
exports.createComment = async (req, res) => {
  try {
    const { user_id, job_id, comment } = req.body;

    if (!user_id || !job_id || !comment) {
      return res.status(400).json({ message: "user_id, job_id, and comment are required" });
    }

    const [result] = await db.query(
      "INSERT INTO comments (user_id, job_id, comment, created_at, updated_at) VALUES (?, ?, ?, NOW(), NOW())",
      [user_id, job_id, comment]
    );

    res.status(201).json({
      success: true,
      message: "Comment created successfully",
      data: { id: result.insertId, user_id, job_id, comment }
    });
  } catch (error) {
    console.error("Error creating comment:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get comments for a job with pagination
exports.getComments = async (req, res) => {
  try {
    const { job_id } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = 2; // Show 2 comments per page

    const offset = (page - 1) * limit;

    // Get total count
    const [[countResult]] = await db.query(
      "SELECT COUNT(*) as total FROM comments WHERE job_id = ?",
      [job_id]
    );

    const total = countResult.total;
    const totalPages = Math.ceil(total / limit);

    // Fetch comments with visitor details
    const [comments] = await db.query(
      `SELECT 
        c.id, 
        c.user_id, 
        c.comment, 
        c.created_at,
        v.name, 
        v.email
      FROM comments c
      JOIN visitors v ON c.user_id = v.id
      WHERE c.job_id = ?
      ORDER BY c.created_at DESC
      LIMIT ? OFFSET ?`,
      [job_id, limit, offset]
    );

    res.status(200).json({
      success: true,
      data: comments,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages
      }
    });
  } catch (error) {
    console.error("Error fetching comments:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
