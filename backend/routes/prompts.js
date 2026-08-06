const express = require("express");
const router = express.Router();
const Prompt = require("../models/Prompt");
const Echo = require("../models/Echo");
const auth = require("../middleware/auth");
const { askEngine } = require("../services/ai");
const { analyzeAnswer } = require("../services/analyze");
const Company = require("../models/Company");
const Competitor = require("../models/Competitor");


router.get("/",auth, async (req, res) => {
  try {
    const prompts = await Prompt.find();
    res.json(prompts);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }   
});

router.post("/", auth, async (req, res) => {
  try {
    const prompt = await Prompt.create({
      text: req.body.text,
      company: req.body.company
    });
    res.status(201).json(prompt);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get("/:id/echoes", auth, async (req, res) => {
  try {
    const promptId = req.params.id;
    const list = await Echo.find({ prompt: req.params.id });
    res.json(list);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post("/:id/run", auth, async (req, res) => {
  try {
    const prompt = await Prompt.findById(req.params.id);
    if (!prompt) {
      return res.status(404).json({ error: "Prompt not found" });
    }

    const company = await Company.findById(prompt.company);
    const competitors = await Competitor.find({ company: prompt.company });
    const competitorNames = competitors.map(c => c.name);

    const answer = await askEngine(prompt.text);

    const analysis = analyzeAnswer(answer, company.name, competitorNames);

    const echo = await Echo.create({
      prompt: prompt._id,
      engine: "gemini",
      responseText: answer,
      mentioned: analysis.mentioned,
      sentiment: analysis.sentiment
    });

    res.status(201).json({
      echo,
      competitorsMentioned: analysis.competitorsMentioned
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;