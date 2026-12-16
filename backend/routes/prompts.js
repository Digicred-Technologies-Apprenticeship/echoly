const express = require("express");
const router = express.Router();
const Prompt = require("../models/Prompt");
const Echo = require("../models/Echo");
const auth = require("../middleware/auth");
const { askEngine } = require("../services/ai");
const { analyzeAnswer } = require("../services/analyze");
const { getBrands } = require("../services/brands");
const Company = require("../models/Company");
const Competitor = require("../models/Competitor");

// Finds a prompt ONLY if its company belongs to the logged-in user.
// Returns { prompt, company } or null.
async function getMyPrompt(promptId, userId) {
  const prompt = await Prompt.findById(promptId);
  if (!prompt) return null;
  const company = await Company.findOne({ _id: prompt.company, owner: userId });
  if (!company) return null;
  return { prompt, company };
}

router.get("/:id/echoes", auth, async (req, res) => {
  try {
    const mine = await getMyPrompt(req.params.id, req.userId);
    if (!mine) {
      return res.status(404).json({ error: "Prompt not found" });
    }
    const list = await Echo.find({ prompt: mine.prompt._id });
    res.json(list);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post("/:id/run", auth, async (req, res) => {
  try {
    const mine = await getMyPrompt(req.params.id, req.userId);
    if (!mine) {
      return res.status(404).json({ error: "Prompt not found" });
    }
    const { prompt, company } = mine;

    const competitors = await Competitor.find({ company: company._id });
    const competitorNames = competitors.map((c) => c.name);

    const answer = await askEngine(prompt.text);

    const analysis = analyzeAnswer(answer, company.name, competitorNames);
    const { brands, source } = await getBrands(answer);

    const echo = await Echo.create({
      prompt: prompt._id,
      engine: "gemini",
      responseText: answer,
      mentioned: analysis.mentioned,
      sentiment: analysis.sentiment,
      brands,
      brandSource: source,
    });

    res.status(201).json({
      echo,
      competitorsMentioned: analysis.competitorsMentioned,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;