const db = require("../config/db");

// ─────────────────────────────────────────────
// Helper: extract YouTube video ID
// ─────────────────────────────────────────────
const extractYouTubeId = (url) => {
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([^&\s]+)/,
    /(?:youtu\.be\/)([^?\s]+)/,
    /(?:youtube\.com\/shorts\/)([^?\s]+)/,
    /(?:youtube\.com\/embed\/)([^?\s]+)/,
  ];
  for (const pattern of patterns) {
    const match = url?.match(pattern);
    if (match) return match[1];
  }
  return null;
};


// ============================================
// ADD VIDEO
// ============================================
exports.addVideo = async (req, res) => {
  try {
    const { title, youtube_url, badge, badge_color } = req.body;

    if (!title || !youtube_url) {
      return res.status(400).json({
        success: false,
        message: "Title and YouTube URL are required",
      });
    }

    const videoId = extractYouTubeId(youtube_url);
    if (!videoId) {
      return res.status(400).json({
        success: false,
        message: "Invalid YouTube URL. Please paste a valid YouTube video link.",
      });
    }

    const [result] = await db.query(
      `INSERT INTO youtube_videos
        (title, youtube_url, badge, badge_color, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, 1, NOW(), NOW())`,
      [
        title.trim(),
        youtube_url.trim(),
        badge?.trim()       || null,
        badge_color?.trim() || "#003366",
      ]
    );

    res.status(201).json({
      success: true,
      message: "Video added successfully",
      video_id: result.insertId,
    });

  } catch (error) {
    console.error("Add Video Error:", error);
    res.status(500).json({ success: false, message: "Failed to add video" });
  }
};


// ============================================
// GET ALL VIDEOS (admin)
// ============================================
exports.getAllVideos = async (req, res) => {
  try {
    const [videos] = await db.query(
      `SELECT id, title, youtube_url, badge, badge_color, is_active, created_at, updated_at
       FROM youtube_videos
       ORDER BY created_at DESC`
    );

    res.status(200).json({
      success: true,
      data: videos,
      total: videos.length,
    });

  } catch (error) {
    console.error("Get All Videos Error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch videos" });
  }
};


// ============================================
// GET ACTIVE VIDEOS (public)
// ============================================
exports.getActiveVideos = async (req, res) => {
  try {
    const [videos] = await db.query(
      `SELECT id, title, youtube_url, badge, badge_color, created_at
       FROM youtube_videos
       WHERE is_active = 1
       ORDER BY created_at DESC`
    );

    res.status(200).json({
      success: true,
      data: videos,
      total: videos.length,
    });

  } catch (error) {
    console.error("Get Active Videos Error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch videos" });
  }
};


// ============================================
// UPDATE VIDEO  ← NEW
// ============================================
exports.updateVideo = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, youtube_url, badge, badge_color } = req.body;

    if (!id || isNaN(id)) {
      return res.status(400).json({ success: false, message: "Invalid video ID" });
    }

    if (!title || !youtube_url) {
      return res.status(400).json({
        success: false,
        message: "Title and YouTube URL are required",
      });
    }

    const videoId = extractYouTubeId(youtube_url);
    if (!videoId) {
      return res.status(400).json({
        success: false,
        message: "Invalid YouTube URL",
      });
    }

    const [result] = await db.query(
      `UPDATE youtube_videos
       SET title = ?, youtube_url = ?, badge = ?, badge_color = ?, updated_at = NOW()
       WHERE id = ?`,
      [
        title.trim(),
        youtube_url.trim(),
        badge?.trim() || null,
        badge_color?.trim() || "#003366",
        id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Video not found" });
    }

    res.status(200).json({ success: true, message: "Video updated successfully" });

  } catch (error) {
    console.error("Update Video Error:", error);
    res.status(500).json({ success: false, message: "Failed to update video" });
  }
};


// ============================================
// TOGGLE ACTIVE / INACTIVE
// ============================================
exports.toggleVideo = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(id)) {
      return res.status(400).json({ success: false, message: "Invalid video ID" });
    }

    const [result] = await db.query(
      `UPDATE youtube_videos
       SET is_active = IF(is_active = 1, 0, 1), updated_at = NOW()
       WHERE id = ?`,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Video not found" });
    }

    res.status(200).json({ success: true, message: "Video status updated" });

  } catch (error) {
    console.error("Toggle Video Error:", error);
    res.status(500).json({ success: false, message: "Failed to update video" });
  }
};


// ============================================
// DELETE VIDEO
// ============================================
exports.deleteVideo = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(id)) {
      return res.status(400).json({ success: false, message: "Invalid video ID" });
    }

    const [result] = await db.query(
      `DELETE FROM youtube_videos WHERE id = ?`,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Video not found" });
    }

    res.status(200).json({ success: true, message: "Video deleted successfully" });

  } catch (error) {
    console.error("Delete Video Error:", error);
    res.status(500).json({ success: false, message: "Failed to delete video" });
  }
};