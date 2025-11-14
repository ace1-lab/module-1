// server.js
import express from "express";
import axios from "axios";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();
const app = express();
const PORT = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

// 🔹 AI route planning endpoint
app.post("/api/plan", async (req, res) => {
  const { startPlace, days } = req.body;

  try {
    // Use Gemini free API
    const response = await axios.post(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent",
      {
        contents: [
          {
            parts: [
              {
                text: `
You are an AI travel planner for Karnataka.
Plan a trip starting from ${startPlace}, covering the best nearby tourist spots in ${days} days.
Organize them as levels (Level 1, Level 2, etc.) based on distance.
Also include:
- Travel route (air, land, or road)
- Estimated cost (budget range)
- Weather info
- Total days and date range
- Return route to ${startPlace}
Provide output in JSON with keys: "itinerary", "cost", "weather", "transport", "dates".
`
              }
            ]
          }
        ]
      },
      {
        params: { key: process.env.GEMINI_API_KEY },
        headers: { "Content-Type": "application/json" }
      }
    );

    const aiText = response.data.candidates?.[0]?.content?.parts?.[0]?.text || "No data.";
    res.json({ success: true, data: aiText });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "AI planning failed" });
  }
});

app.listen(PORT, () => console.log(`✅ SmartKarnataka server running at http://localhost:${PORT}`));
