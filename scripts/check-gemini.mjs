// Stage 0 check: one server-side request to Gemini. Prints only "OK" or the error text.
// Run: npm run check:gemini   (reads .env.local)
import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";

if (!apiKey) {
  console.error("Error: GEMINI_API_KEY is empty in .env.local");
  process.exit(1);
}

try {
  const ai = new GoogleGenAI({ apiKey });
  const res = await ai.models.generateContent({
    model,
    contents: "Reply with the single word OK.",
  });
  if (!res.text) throw new Error("Empty response from model " + model);
  console.log(`OK (model: ${model})`);
} catch (err) {
  console.error("Error:", err?.message ?? String(err));
  process.exit(1);
}
