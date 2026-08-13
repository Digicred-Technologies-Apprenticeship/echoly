const express = require("express");
const router = express.Router();
const Company = require("../models/Company");
const Prompt = require("../models/Prompt");
const Competitor = require("../models/Competitor");
const auth = require("../middleware/auth");
const Echo = require("../models/Echo");

router.get("/", auth, async (req, res) => {
  try {
    const companies = await Company.find();
    res.json(companies);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post("/", auth, async (req, res) => {
  try {
    const company = await Company.create({
      name: req.body.name,
      industry: req.body.industry,
      description: req.body.description,
      owner: req.userId
    });
    res.status(201).json(company);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});
router.get("/:id", auth, async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }
    res.json(company);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get("/:id/competitors", auth, async (req, res) => {
  try {
    const competitors = await Competitor.find({ company: req.params.id });
    res.json(competitors);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

    router.post("/:id/competitors", auth, async (req, res) => {
      try {
        const competitor = await Competitor.create({
          name: req.body.name,
          company: req.params.id
        });
        res.status(201).json(competitor);
      } catch (error) {
        res.status(400).json({ error: error.message });
      }
    });

      router.get("/:id/prompts", auth, async (req, res) => {
  try {
    const prompts = await Prompt.find({ company: req.params.id });
    res.json(prompts);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post("/:id/prompts", auth, async (req, res) => {
  try {
    const prompt = await Prompt.create({
      text: req.body.text,
      company: req.params.id
    });
    res.status(201).json(prompt);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get("/:id/geoscore", auth, async (req, res) => {
  try {
    const prompts = await Prompt.find({ company: req.params.id });
    const promptIds = prompts.map(p => p._id);

    const echoes = await Echo.find({ prompt: { $in: promptIds } });

    if (echoes.length === 0) {
      return res.json({
        companyId: req.params.id,
        geoScore: 0,
        totalEchoes: 0,
        note: "No runs yet"
      });
    }

    const mentionedCount = echoes.filter(e => e.mentioned).length;
    const geoScore = Math.round((mentionedCount / echoes.length) * 100);

    res.json({
      companyId: req.params.id,
      geoScore,
      mentionedCount,
      totalEchoes: echoes.length
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});



module.exports = router;