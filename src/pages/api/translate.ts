import type { NextApiRequest, NextApiResponse } from "next";

// --- Provider Configuration ---
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent?key=${GEMINI_API_KEY}`;

async function translateWithGroq(text: string, langName: string): Promise<string | null> {
  if (!GROQ_API_KEY) return null;

  try {
    const response = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "user",
            content: `Translate the following text to ${langName}. Only return the translated text, nothing else.\n\n${text}`,
          },
        ],
        temperature: 0.2,
        max_tokens: 1024,
      }),
    });

    if (!response.ok) return null;

    const data = await response.json();
    return data?.choices?.[0]?.message?.content ?? null;
  } catch {
    return null;
  }
}

async function translateWithGemini(text: string, langName: string): Promise<string | null> {
  if (!GEMINI_API_KEY) return null;

  try {
    const response = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `Translate the following text to ${langName}. Only return the translated text, nothing else.\n\n${text}`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 1024,
        },
      }),
    });

    if (!response.ok) return null;

    const data = await response.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
  } catch {
    return null;
  }
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { message, language } = req.body as {
      message: string;
      language: string;
    };

    // If language is English, return the message as-is
    if (language === "en-US" || language === "en") {
      return res.status(200).send(message);
    }

    const langName =
      language === "hi" ? "Hindi" : language === "ja" ? "Japanese" : "English";

    // Try Groq first, then Gemini
    const translated =
      (await translateWithGroq(message, langName)) ??
      (await translateWithGemini(message, langName)) ??
      message; // Fallback to original

    res.status(200).send(translated);
  } catch (error) {
    console.error("Error in translate API:", error);
    res.status(200).send(req.body?.message ?? ""); // Fallback to original
  }
}
