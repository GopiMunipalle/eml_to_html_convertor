import express from "express";
import fs from "fs";
import path from "path";
import buildEmlPreview from "./buildemlpreview.js";

const router = express.Router();

router.get("/preview/:fileName", async (req, res) => {
  try {
    const { fileName } = req.params;

    // Full path of .eml file
    const emlPath = path.join(process.cwd(), "uploads", fileName);

    // Read .eml file from local folder
    const emlBuffer = fs.readFileSync(emlPath);

    // Remove .eml extension for baseName
    const baseName = fileName.replace(".eml", "");

    // 🔥 CALL FUNCTION HERE
    const { previewUrl, attachmentUrls, meta } =
      await buildEmlPreview(emlBuffer, baseName);

    res.json({
      success: true,
      subject: meta.subject,
      from: meta.from,
      previewUrl,
      attachments: attachmentUrls,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error generating preview" });
  }
});

export default router;
