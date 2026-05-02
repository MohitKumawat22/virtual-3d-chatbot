import type { NextApiRequest, NextApiResponse } from "next";

// Simple lip sync data generator
// Since the original Cloud Run service is unavailable, we generate basic lip sync data
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // Generate a basic lip sync pattern
    // The 3D avatar expects an object with mouthCues
    const mouthCues = [];
    const duration = 3.0; // approximate duration in seconds
    const cueCount = 20;

    for (let i = 0; i < cueCount; i++) {
      const start = (i / cueCount) * duration;
      const end = ((i + 1) / cueCount) * duration;
      const values = ["A", "B", "C", "D", "E", "F", "X"];
      const value = values[Math.floor(Math.random() * values.length)];
      mouthCues.push({ start, end, value });
    }

    res.status(200).json({ mouthCues });
  } catch (error) {
    console.error("Error in lipsync API:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}
