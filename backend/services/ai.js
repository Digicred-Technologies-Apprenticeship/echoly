const { GoogleGenerativeAI, SchemaType } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const MODEL = "gemini-flash-latest";

// Google returns 503 "high demand" from time to time. That is temporary and
// clears on its own, so it is worth trying again after a short wait.
//
// A quota block (429) is NOT retried, because waiting a few seconds cannot
// give you back a daily allowance - retrying would just waste time and, worse,
// could count against you again.
async function withRetry(call, attempts = 3) {
  let lastError;
  for (let i = 0; i < attempts; i++) {
    try {
      return await call();
    } catch (err) {
      lastError = err;
      const message = String(err.message || "");
      const isQuota = /429|quota|RESOURCE_EXHAUSTED/i.test(message);
      const isBusy = /503|high demand|overloaded|UNAVAILABLE/i.test(message);

      if (isQuota || !isBusy || i === attempts - 1) throw err;

      const wait = 2000 * (i + 1); // 2s, then 4s
      console.warn(`Gemini busy, retrying in ${wait / 1000}s...`);
      await new Promise((r) => setTimeout(r, wait));
    }
  }
  throw lastError;
}

// Asks the AI a customer's question and returns the answer as written.
async function askEngine(promptText) {
  const model = genAI.getGenerativeModel({ model: MODEL });
  const result = await withRetry(() => model.generateContent(promptText));
  return result.response.text();
}

// Reads an answer and returns just the brand names, in the order they appear.
//
// WHY THIS IS AN AI CALL AND NOT A REGEX
// Deciding "is this a brand?" is a question about MEANING, not about shape.
// "Royal Canin" and "Top Vet Lines" are structurally identical - two or three
// capitalised words after a list marker. Nothing in the text distinguishes
// them; only knowing what they mean does. Two attempts at pattern matching
// both leaked section headings ("Offerings", "Philosophy", "Top Vet Lines")
// because each one encoded the formatting habits of the answers it was tested
// against rather than anything true about brand names.
//
// `responseSchema` forces the model to reply with a JSON array of strings, so
// there is no prose to parse and no markdown fences to strip.
async function extractBrandsWithAI(answerText) {
  const model = genAI.getGenerativeModel({
    model: MODEL,
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: SchemaType.ARRAY,
        items: { type: SchemaType.STRING },
      },
      temperature: 0, // same answer every time for the same input
    },
  });

  const instruction = `You are given an AI assistant's answer to a shopping question.

List the BRANDS it names, in the order they first appear.

ONE ENTRY PER BRAND. If the answer names several product lines from the same
brand, return the parent brand once, not each line. For example, if it mentions
"Hill's Science Diet", "Hill's Prescription Diet" and "Hill's a/d", return only
"Hill's". If it mentions "Royal Canin Veterinary Diet" and "Royal Canin",
return only "Royal Canin". Use the shortest form that still identifies the
company.

INCLUDE: companies, brands and retailers a customer could buy from.

EXCLUDE: section headings, category names and descriptive labels. For example:
"Offerings", "Ingredients", "Philosophy", "Format", "Key Variants",
"Why it's great", "The Gold Standards", "Top Vet Lines", "Quick-Commerce Apps",
"Fresh-Cooked & Frozen Brands", "Premium Wet Food", "Homemade Bone Broth",
"Best Commercial Meal Toppers".

If a heading contains a brand name, return only the brand name.
Return an empty array if no brands are named.

ANSWER:
---
${answerText}
---`;

  const result = await withRetry(() => model.generateContent(instruction));
  const parsed = JSON.parse(result.response.text());

  if (!Array.isArray(parsed)) return [];

  // Tidy up: trim, drop empties, remove duplicates ignoring case, cap the list.
  const seen = new Set();
  const brands = [];
  for (const item of parsed) {
    if (typeof item !== "string") continue;
    const name = item.trim();
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    brands.push(name);
    if (brands.length >= 15) break;
  }
  return brands;
}

module.exports = { askEngine, extractBrandsWithAI };