const db = require("../config/db");

// Register or get visitor
exports.registerVisitor = async (req, res) => {
  try {
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: "Name and email are required" });
    }

    // Check if visitor already exists
    const [existingVisitor] = await db.query(
      "SELECT id FROM visitors WHERE email = ?",
      [email]
    );

    if (existingVisitor.length > 0) {
      return res.status(200).json({
        success: true,
        message: "Visitor already registered",
        data: { id: existingVisitor[0].id, email }
      });
    }

    // Create new visitor
    const [result] = await db.query(
      "INSERT INTO visitors (name, email, created_at, updated_at) VALUES (?, ?, NOW(), NOW())",
      [name, email]
    );

    res.status(201).json({
      success: true,
      message: "Visitor registered successfully",
      data: { id: result.insertId, name, email }
    });
  } catch (error) {
    console.error("Error registering visitor:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get visitor by email
exports.getVisitor = async (req, res) => {
  try {
    const { email } = req.params;

    const [visitor] = await db.query(
      "SELECT id, name, email FROM visitors WHERE email = ?",
      [email]
    );

    if (visitor.length === 0) {
      return res.status(404).json({ message: "Visitor not found" });
    }

    res.status(200).json({
      success: true,
      data: visitor[0]
    });
  } catch (error) {
    console.error("Error fetching visitor:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
