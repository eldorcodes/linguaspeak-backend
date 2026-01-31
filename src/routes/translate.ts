import { Router } from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { speechToText } from "../services/stt";
import { translateText } from "../services/translate";
import { textToSpeech } from "../services/tts";

const router = Router();

const UPLOAD_DIR = path.join(process.cwd(), "uploads");
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR);
}

/**
 * ✅ Multer storage WITH extension
 */
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, _file, cb) => {
    const filename = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.m4a`; // 🔥 FORCE EXTENSION
    cb(null, filename);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
});

router.post("/", upload.single("audio"), async (req, res) => {
  let uploadedPath: string | undefined;

  try {
    if (!req.file?.path) {
      return res.status(400).json({ error: "Audio upload failed" });
    }

    uploadedPath = req.file.path;

    const from = typeof req.body.from === "string" ? req.body.from : "en";
    const to = typeof req.body.to === "string" ? req.body.to : "es";

    console.log("🎧 Received audio:", uploadedPath);

    const transcript = await speechToText(uploadedPath);

    if (!transcript.trim()) {
      throw new Error("No speech detected");
    }

    const translation = await translateText(transcript, from, to);
    const audioUrl = await textToSpeech(translation, to);

    return res.json({
      transcript,
      translation,
      audioUrl,
    });
  } catch (e: any) {
    console.error("Translate error:", e);
    return res.status(500).json({
      error: e.message || "Translation failed",
    });
  } finally {
    // 🧹 cleanup
    if (uploadedPath && fs.existsSync(uploadedPath)) {
      fs.unlinkSync(uploadedPath);
    }
  }
});

export default router;