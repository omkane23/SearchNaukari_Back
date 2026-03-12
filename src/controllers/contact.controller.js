const db = require("../config/db");

// Submit contact form
exports.submitContactForm = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Validate required fields
    if (!email || !message) {
      return res.status(400).json({
        success: false,
        message: "Email and message are required"
      });
    }

    // Insert into database
    const [result] = await db.query(
      "INSERT INTO contact_us (name, email, subject, message) VALUES (?, ?, ?, ?)",
      [name || null, email, subject || null, message]
    );

    res.status(201).json({
      success: true,
      message: "Thank you for contacting us! We will get back to you soon.",
      data: {
        id: result.insertId,
        name,
        email,
        subject,
        message
      }
    });
  } catch (error) {
    console.error("Error submitting contact form:", error);
    res.status(500).json({
      success: false,
      message: "Failed to submit contact form. Please try again later.",
      error: error.message
    });
  }
};

// Get all contact submissions (admin)
exports.getAllContactSubmissions = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    // Get total count
    const [[countResult]] = await db.query(
      "SELECT COUNT(*) as total FROM contact_us"
    );

    const total = countResult.total;
    const totalPages = Math.ceil(total / limit);

    // Fetch submissions
    const [submissions] = await db.query(
      "SELECT * FROM contact_us ORDER BY id DESC LIMIT ? OFFSET ?",
      [limit, offset]
    );

    res.status(200).json({
      success: true,
      data: submissions,
      pagination: {
        page,
        limit,
        total,
        totalPages
      }
    });
  } catch (error) {
    console.error("Error fetching contact submissions:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch submissions",
      error: error.message
    });
  }
};
