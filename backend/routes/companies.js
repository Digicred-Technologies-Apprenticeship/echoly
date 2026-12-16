const express = require("express");
const router = express.Router();
const Company = require("../models/Company");
const Prompt = require("../models/Prompt");
const Competitor = require("../models/Competitor");
const Echo = require("../models/Echo");
const auth = require("../middleware/auth");
const { askEngine } = require("../services/ai");
const { analyzeAnswer } = require("../services/analyze");
const { extractBrands } = require("../services/brands");

// ---------- helpers for running prompts ----------

// Gives up on a request that takes too long, instead of waiting forever
function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Gemini took too long (timeout)")), ms)
    ),
  ]);
}

// Ask Gemini. Retry if Google says "busy" or the request timed out.
async function askWithRetry(text, tries = 3) {
  for (let attempt = 1; attempt <= tries; attempt++) {
    try {
      return await withTimeout(askEngine(text), 45000);
    } catch (err) {
      const dailyLimit = /PerDay/i.test(err.message); // no point retrying until tomorrow
      const retryable = !dailyLimit && /503|429|overloaded|high demand|timeout/i.test(err.message);
      if (!retryable || attempt === tries) throw err;
      await new Promise((resolve) => setTimeout(resolve, 2000 * attempt));
    }
  }
}

// Cook ONE prompt: ask Gemini, analyse, save. Never throws, so one failure can't break the others.
// Returns a Map of promptId -> that prompt's NEWEST echo.
//
// WHY THIS EXISTS: both /geoscore and /results used to loop over the prompts
// and run `Echo.findOne` inside the loop. With 6 prompts that is 1 query for
// the prompts plus 6 more for the echoes - 7 round trips to MongoDB Atlas.
// With 100 prompts it is 101. That shape is called the N+1 query problem, and
// it gets slower in direct proportion to your data.
//
// This fetches every echo for every prompt in ONE query, newest first, then
// keeps the first one it sees per prompt - which is the newest, because the
// query is already sorted. Two queries total, no matter how many prompts.
async function newestEchoPerPrompt(prompts) {
  const ids = prompts.map((p) => p._id);
  if (ids.length === 0) return new Map();

  const echoes = await Echo.find({ prompt: { $in: ids } }).sort({ createdAt: -1 });

  const newest = new Map();
  for (const echo of echoes) {
    const key = String(echo.prompt);
    if (!newest.has(key)) newest.set(key, echo); // first seen = newest
  }
  return newest;
}

async function runOnePrompt(prompt, company, competitorNames) {
  try {
    const answer = await askWithRetry(prompt.text);
    const analysis = analyzeAnswer(answer, company.name, competitorNames);
    const { brands, source } = await getBrands(answer);
    await Echo.create({
      prompt: prompt._id,
      engine: "gemini",
      responseText: answer,
      mentioned: analysis.mentioned,
      sentiment: analysis.sentiment,
      brands,
      brandSource: source,
    });
    return {
      promptId: prompt._id,
      ok: true,
      mentioned: analysis.mentioned,
      competitorsMentioned: analysis.competitorsMentioned,
    };
  } catch (err) {
    return { promptId: prompt._id, ok: false, error: err.message };
  }
}

// ---------- companies ----------

router.get("/", auth, async (req, res) => {
  try {
    const companies = await Company.find({ owner: req.userId });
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
      owner: req.userId,
    });
    res.status(201).json(company);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get("/:id", auth, async (req, res) => {
  try {
    const company = await Company.findOne({ _id: req.params.id, owner: req.userId });
    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }
    res.json(company);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put("/:id", auth, async (req, res) => {
  try {
    const company = await Company.findOneAndUpdate(
      { _id: req.params.id, owner: req.userId },
      {
        name: req.body.name,
        industry: req.body.industry,
        description: req.body.description,
      },
      { new: true, runValidators: true }
    );
    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }
    res.json(company);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ---------- competitors ----------

router.get("/:id/competitors", auth, async (req, res) => {
  try {
    const company = await Company.findOne({ _id: req.params.id, owner: req.userId });
    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }
    const competitors = await Competitor.find({ company: company._id });
    res.json(competitors);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post("/:id/competitors", auth, async (req, res) => {
  try {
    const company = await Company.findOne({ _id: req.params.id, owner: req.userId });
    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }
    const competitor = await Competitor.create({
      name: req.body.name,
      company: company._id,
    });
    res.status(201).json(competitor);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete("/:id/competitors/:competitorId", auth, async (req, res) => {
  try {
    const company = await Company.findOne({ _id: req.params.id, owner: req.userId });
    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }
    const deleted = await Competitor.findOneAndDelete({
      _id: req.params.competitorId,
      company: company._id,
    });
    if (!deleted) {
      return res.status(404).json({ error: "Competitor not found" });
    }
    res.json({ message: "Competitor deleted" });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ---------- prompts ----------

router.get("/:id/prompts", auth, async (req, res) => {
  try {
    const company = await Company.findOne({ _id: req.params.id, owner: req.userId });
    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }
    const prompts = await Prompt.find({ company: company._id });
    res.json(prompts);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post("/:id/prompts", auth, async (req, res) => {
  try {
    const company = await Company.findOne({ _id: req.params.id, owner: req.userId });
    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }
    const prompt = await Prompt.create({
      text: req.body.text,
      company: company._id,
    });
    res.status(201).json(prompt);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete("/:id/prompts/:promptId", auth, async (req, res) => {
  try {
    const company = await Company.findOne({ _id: req.params.id, owner: req.userId });
    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }
    const deleted = await Prompt.findOneAndDelete({
      _id: req.params.promptId,
      company: company._id,
    });
    if (!deleted) {
      return res.status(404).json({ error: "Prompt not found" });
    }
    // also remove the saved AI answers that belonged to this prompt
    await Echo.deleteMany({ prompt: deleted._id });
    res.json({ message: "Prompt deleted" });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ---------- score, results, run all ----------

router.get("/:id/geoscore", auth, async (req, res) => {
  try {
    const company = await Company.findOne({ _id: req.params.id, owner: req.userId });
    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }

    const prompts = await Prompt.find({ company: company._id });
    const newest = await newestEchoPerPrompt(prompts);

    // count only the NEWEST answer for each prompt
    let total = 0;
    let mentioned = 0;
    for (const prompt of prompts) {
      const echo = newest.get(String(prompt._id));
      if (echo) {
        total++;
        if (echo.mentioned) mentioned++;
      }
    }

    const geoScore = total === 0 ? 0 : (mentioned / total) * 100;
    res.json({
      companyId: company._id,
      geoScore,
      mentionedCount: mentioned,
      totalEchoes: total,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id/results", auth, async (req, res) => {
  try {
    const company = await Company.findOne({ _id: req.params.id, owner: req.userId });
    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }

    const prompts = await Prompt.find({ company: company._id });
    const competitors = await Competitor.find({ company: company._id });
    const competitorNames = competitors.map((c) => c.name);

    const newest = await newestEchoPerPrompt(prompts);

    const results = [];
    for (const prompt of prompts) {
      // newest saved answer for this prompt (undefined if it was never run)
      const echo = newest.get(String(prompt._id)) || null;
      let competitorsMentioned = [];
      let brands = [];
      let rank = null; // where your brand sits in the AI's list (1 = first)
      if (echo) {
        // Answers saved before brands were stored on the Echo still work:
        // fall back to reading them from the text on the fly.
        brands =
          echo.brands && echo.brands.length > 0
            ? echo.brands
            : extractBrands(echo.responseText);
        const idx = brands.findIndex((b) =>
          b.toLowerCase().includes(company.name.toLowerCase())
        );
        if (idx !== -1) rank = idx + 1;
        competitorsMentioned = [
          ...new Set(
            analyzeAnswer(echo.responseText, company.name, competitorNames)
              .competitorsMentioned
          ),
        ];
      }
      results.push({
        promptId: prompt._id,
        text: prompt.text,
        echo,
        competitorsMentioned,
        brands,
        rank,
      });
    }

    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/run-all", auth, async (req, res) => {
  try {
    const company = await Company.findOne({ _id: req.params.id, owner: req.userId });
    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }

    const prompts = await Prompt.find({ company: company._id });
    if (prompts.length === 0) {
      return res.status(400).json({ error: "Add at least one prompt first" });
    }

    const competitors = await Competitor.find({ company: company._id });
    const competitorNames = competitors.map((c) => c.name);

    const results = [];
    const BATCH_SIZE = 3; // cook 3 prompts at the same time
    for (let i = 0; i < prompts.length; i += BATCH_SIZE) {
      const batch = prompts.slice(i, i + BATCH_SIZE);
      const batchResults = await Promise.all(
        batch.map((p) => runOnePrompt(p, company, competitorNames))
      );
      results.push(...batchResults);
    }

    const ran = results.filter((r) => r.ok).length;
    res.json({ ran, failed: results.length - ran, results });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;