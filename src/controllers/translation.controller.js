const axios = require("axios");

/**
 * Translate text using Google Translate API
 * Using Google Cloud Translation API alternative (free tier)
 */
exports.translateText = async (req, res) => {
  try {
    const { text, targetLanguage, sourceLanguage = "en" } = req.body;

    if (!text || !targetLanguage) {
      return res.status(400).json({
        success: false,
        message: "Text and targetLanguage are required",
      });
    }

    // Using MyMemory Translation API (free, no key required)
    const encodedText = encodeURIComponent(text);
    const url = `https://api.mymemory.translated.net/get?q=${encodedText}&langpair=${sourceLanguage}|${targetLanguage}`;

    const response = await axios.get(url);

    if (response.data.responseStatus === 200) {
      res.status(200).json({
        success: true,
        data: {
          original: text,
          translated: response.data.responseData.translatedText,
          sourceLanguage,
          targetLanguage,
        },
      });
    } else {
      res.status(500).json({
        success: false,
        message: "Translation service error",
        original: text,
      });
    }
  } catch (error) {
    console.error("Translation error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to translate text",
      error: error.message,
    });
  }
};

/**
 * Translate multiple fields from job object
 */
exports.translateJobData = async (req, res) => {
  try {
    const { jobs, targetLanguage, sourceLanguage = "en" } = req.body;

    if (!jobs || !Array.isArray(jobs) || !targetLanguage) {
      return res.status(400).json({
        success: false,
        message: "Jobs array and targetLanguage are required",
      });
    }

    const fieldsToTranslate = [
      "job_title",
      "organization_name",
      "job_category",
      "job_role",
      "job_type",
    ];

    // Translate each job's fields
    const translatedJobs = await Promise.all(
      jobs.map(async (job) => {
        let translatedJob = { ...job };

        for (const field of fieldsToTranslate) {
          if (job[field]) {
            try {
              const encodedText = encodeURIComponent(job[field]);
              const url = `https://api.mymemory.translated.net/get?q=${encodedText}&langpair=${sourceLanguage}|${targetLanguage}`;
              
              const response = await axios.get(url);
              
              if (response.data.responseStatus === 200) {
                translatedJob[field] = response.data.responseData.translatedText;
              }
            } catch (err) {
              console.error(`Failed to translate ${field}:`, err);
              // Keep original if translation fails
            }
          }
        }

        return translatedJob;
      })
    );

    res.status(200).json({
      success: true,
      data: translatedJobs,
      sourceLanguage,
      targetLanguage,
    });
  } catch (error) {
    console.error("Batch translation error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to translate jobs",
      error: error.message,
    });
  }
};
