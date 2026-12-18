import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Route for Avengers AI Mission Generator
  app.post("/api/gemini/avengers-mission", async (req, res) => {
    try {
      const { heroName, worldName, difficulty } = req.body;
      const prompt = `Create an epic Avengers 3D mission briefing in Arabic for hero "${heroName || 'Iron Man'}" in the open world "${worldName || 'New York City'}" with difficulty "${difficulty || 'Heroic'}".
Output valid JSON in Arabic with:
{
  "missionTitle": "string",
  "objective": "string (2 sentences describing the villain threat and mission goal)",
  "enemyFaction": "string",
  "rewardXP": number (500 to 3000),
  "rewardCoins": number (1000 to 10000),
  "tacticalAdvice": "string"
}`;

      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        input: prompt,
        system_instruction: "You are JARVIS / S.H.I.E.L.D. tactical AI generating epic Avengers mission briefs in Arabic. Return strict JSON.",
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              missionTitle: { type: "string" },
              objective: { type: "string" },
              enemyFaction: { type: "string" },
              rewardXP: { type: "number" },
              rewardCoins: { type: "number" },
              tacticalAdvice: { type: "string" },
            },
            required: ["missionTitle", "objective", "enemyFaction", "rewardXP", "rewardCoins", "tacticalAdvice"],
          },
        },
      });

      const jsonStr = interaction.output_text?.trim() || "{}";
      res.json(JSON.parse(jsonStr));
    } catch (error: any) {
      console.error("Avengers mission API error:", error);
      res.status(500).json({ error: error.message || "Failed to generate mission." });
    }
  });

  // Vite middleware in dev, static files in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
