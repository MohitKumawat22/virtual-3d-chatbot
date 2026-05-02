import axios, { type AxiosRequestConfig } from "axios";
import type { NextApiHandler } from "next";
import { env } from "~/env.mjs";

const handler: NextApiHandler = async (req, res) => {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { text, gender } = req.query;
  const API_KEY = env.ELEVENLABS_API_KEY;

  if (!API_KEY) {
    return res.status(500).json({ error: "ElevenLabs API key not configured" });
  }

  const VOICE_ID =
    gender == "f" ? "EXAVITQu4vr4xnSDxMaL" : "GBv7mTt0atIp3Br8iCZE";

  try {
    const options: AxiosRequestConfig = {
      method: "POST",
      url: `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
      headers: {
        accept: "audio/mpeg",
        "content-type": "application/json",
        "xi-api-key": `${API_KEY}`,
      },
      data: {
        text: text?.toString() ?? "Hello",
      },
      responseType: "arraybuffer",
    };
    const speechDetails = await axios.request(options);
    const audio = speechDetails.data;

    res.setHeader("Content-Type", "audio/mpeg");
    res.status(200).send(audio);
  } catch (error) {
    console.error("ElevenLabs TTS error:", error);
    res.status(500).json({ error: "Text-to-speech failed" });
  }
};

export default handler;
