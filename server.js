import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const genAI = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

app.post("/api/generate-ticket", async (req, res) => {
  try {
    const { userInput } = req.body;

    if (!userInput) {
      return res.status(400).json({ error: "userInput is required" });
    }

    const prompt = `
You are an AI assistant that converts user issues into ServiceNow ticket JSON.

Rules:
- Assignment groups: Payroll, HR_Support, Technical, Time_And_Labor
- Priority is Medium unless payroll related
- Output strictly valid JSON
- No explanation

User Issue:
${userInput}
`;

    const result = await genAI.models.generateContent({
      model: "gemini-2.0-flash",
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
    });

    const responseText =
      result.text ||
      result.candidates?.[0]?.content?.parts?.[0]?.text;

    res.json({
      success: true,
      data: responseText,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Failed to generate ticket",
      details: err.message,
    });
  }
});

app.listen(4000, () => {
  console.log("Backend running on http://localhost:4000");
});
