const express = require("express");
const router = express.Router();
const Prompt = require("../models/Prompt");
const Echo = require("../models/Echo");

router.get("/", async (req, res) => {
  try {
    const prompts = await Prompt.find();
    res.json(prompts);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }   
});

router.post("/", async (req, res) => {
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

router.get("/:id/echoes", async (req, res) => {
  try {
    const promptId = req.params.id;
    const list = await Echo.find({ prompt: req.params.id });
    res.json(list);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});


module.exports = router;