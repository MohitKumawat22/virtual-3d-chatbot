import type { NextApiRequest, NextApiResponse } from "next";

// --- Provider Configuration ---
// Primary: Groq (free, fast, generous limits)
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_MODEL = "llama-3.3-70b-versatile";
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

// Fallback: Gemini
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = "gemini-2.0-flash-lite";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

// --- Groq Provider (OpenAI-compatible) ---
async function callGroq(
  systemPrompt: string,
  history: { author: string; message: string }[],
  userMessage: string
): Promise<{ ok: boolean; text: string; rateLimited: boolean }> {
  if (!GROQ_API_KEY) {
    return { ok: false, text: "Groq API key not configured", rateLimited: false };
  }

  const messages: { role: string; content: string }[] = [];

  // System instruction
  messages.push({ role: "system", content: systemPrompt });

  // Conversation history
  if (history && history.length > 0) {
    for (const msg of history) {
      if (msg.message && msg.message.trim()) {
        messages.push({
          role: msg.author === "user" ? "user" : "assistant",
          content: msg.message,
        });
      }
    }
  }

  // Current user message
  messages.push({ role: "user", content: userMessage });

  try {
    const response = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages,
        temperature: 0.5,
        max_tokens: 2048,
        top_p: 0.9,
      }),
    });

    if (response.status === 429) {
      console.warn("Groq rate limited, will try fallback");
      return { ok: false, text: "", rateLimited: true };
    }

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Groq error (${response.status}):`, errorText);
      return { ok: false, text: errorText, rateLimited: false };
    }

    const data = await response.json();
    const text =
      data?.choices?.[0]?.message?.content ??
      "Sorry, I could not generate a response.";

    return { ok: true, text, rateLimited: false };
  } catch (error) {
    console.error("Groq fetch error:", error);
    return { ok: false, text: "Groq connection failed", rateLimited: false };
  }
}

// --- Gemini Provider (Fallback) ---
async function callGemini(
  systemPrompt: string,
  history: { author: string; message: string }[],
  userMessage: string
): Promise<{ ok: boolean; text: string; rateLimited: boolean }> {
  if (!GEMINI_API_KEY) {
    return { ok: false, text: "Gemini API key not configured", rateLimited: false };
  }

  const contents: { role: string; parts: { text: string }[] }[] = [];

  // Conversation history
  if (history && history.length > 0) {
    for (const msg of history) {
      if (msg.message && msg.message.trim()) {
        contents.push({
          role: msg.author === "user" ? "user" : "model",
          parts: [{ text: msg.message }],
        });
      }
    }
  }

  // Current message
  contents.push({
    role: "user",
    parts: [{ text: userMessage }],
  });

  try {
    const response = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents,
        generationConfig: {
          temperature: 0.5,
          maxOutputTokens: 2048,
          topP: 0.9,
        },
      }),
    });

    if (response.status === 429) {
      return { ok: false, text: "", rateLimited: true };
    }

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Gemini error (${response.status}):`, errorText);
      return { ok: false, text: errorText, rateLimited: false };
    }

    const data = await response.json();
    const text =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ??
      "Sorry, I could not generate a response.";

    return { ok: true, text, rateLimited: false };
  } catch (error) {
    console.error("Gemini fetch error:", error);
    return { ok: false, text: "Gemini connection failed", rateLimited: false };
  }
}

// --- Main Handler ---
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!GROQ_API_KEY && !GEMINI_API_KEY) {
    console.error("No AI API keys configured (need GROQ_API_KEY or GEMINI_API_KEY)");
    return res
      .status(500)
      .json({ error: "No AI API keys configured. Set GROQ_API_KEY or GEMINI_API_KEY in .env" });
  }

  try {
    const { message, context, history } = req.body as {
      message: string;
      context: string;
      history: { author: string; message: string }[];
    };

    console.log(`AI request: "${message.substring(0, 50)}..." (${history?.length ?? 0} history msgs)`);

    // Try Groq first (primary), then Gemini (fallback)
    let result = await callGroq(context, history, message);

    if (result.ok) {
      console.log("✅ Response from Groq (primary)");
      return res.status(200).send(result.text);
    }

    console.warn("Groq failed, trying Gemini fallback...");
    result = await callGemini(context, history, message);

    if (result.ok) {
      console.log("✅ Response from Gemini (fallback)");
      return res.status(200).send(result.text);
    }

    // Both providers failed
    console.error("Both AI providers failed");

    if (result.rateLimited) {
      return res.status(429).json({
        error: "⏳ All AI services are temporarily busy. Please wait a minute and try again.",
        rateLimited: true,
      });
    }

    return res.status(500).json({
      error: "Both AI providers are currently unavailable. Please try again later.",
    });
  } catch (error) {
    console.error("Error in AI API handler:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}
