const express = require("express");
const router = express.Router();
const Company = require("../models/Company");
const Prompt = require("../models/Prompt");
const Competitor = require("../models/Competitor");
const auth = require("../middleware/auth");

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

router.get("/:id/geoscore", (req, res) => {
  res.json({ companyId: req.params.id, geoScore: 42, note: "Real scoring comes in Week 5" });
});



module.exports = router;