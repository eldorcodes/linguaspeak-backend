import fs from "fs";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

export async function speechToText(
  filePath: string
): Promise<string> {
  if (!fs.existsSync(filePath)) {
    throw new Error("Audio file not found");
  }

  const stats = fs.statSync(filePath);

  // 🔥 CRITICAL: reject silent files
  if (stats.size < 5000) {
    throw new Error(
      "Recorded audio is too small. Microphone input was not captured."
    );
  }

  const response = await openai.audio.transcriptions.create({
    file: fs.createReadStream(filePath),
    model: "whisper-1",
    temperature: 0,
  });

  const text = response.text?.trim();

  // 🔥 Whisper silence hallucination guard
  if (!text || text.length <= 3) {
    throw new Error("No speech detected. Please speak clearly.");
  }

  return text;
}