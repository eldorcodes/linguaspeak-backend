import fs from "fs";
import path from "path";
import OpenAI from "openai";
import { v4 as uuid } from "uuid";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

const AUDIO_DIR = path.join(process.cwd(), "public/audio");
if (!fs.existsSync(AUDIO_DIR)) fs.mkdirSync(AUDIO_DIR, { recursive: true });

export async function textToSpeech(
  text: string,
  lang: string
): Promise<string> {
  const fileName = `${uuid()}.mp3`;
  const filePath = path.join(AUDIO_DIR, fileName);

  const res = await openai.audio.speech.create({
    model: "gpt-4o-mini-tts",
    voice: "alloy",
    input: text,
  });

  const buffer = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(filePath, buffer);

  return `http://localhost:3000/audio/${fileName}`;
}