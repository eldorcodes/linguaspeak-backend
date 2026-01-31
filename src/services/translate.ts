import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

export async function translateText(
  text: string,
  from: string,
  to: string
): Promise<string> {
  if (!text.trim()) {
    throw new Error("Empty text cannot be translated");
  }

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content:
          "You are a translation engine. Translate text ONLY. Do not explain. Do not add quotes.",
      },
      {
        role: "user",
        content: `Translate from ${from} to ${to}: ${text}`,
      },
    ],
    temperature: 0,
  });

  const translated = response.choices[0]?.message?.content?.trim();

  if (!translated) {
    throw new Error("No translation returned");
  }

  return translated;
}