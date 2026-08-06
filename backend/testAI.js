require("dotenv").config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function testCall() {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
    const result = await model.generateContent("What are the best running shoes for beginners?");
    console.log("✅ AI replied:\n");
    console.log(result.response.text());
  } catch (error) {
    console.error("❌ Failed:", error.message);
  }
}

testCall();