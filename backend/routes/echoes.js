const express = require("express");
const router = express.Router();
const Echo = require("../models/Echo");
const Prompt = require("../models/Prompt");
const Company = require("../models/Company");
const auth = require("../middleware/auth");

router.get("/:id", auth, async (req, res) => {
  try {
    const echo = await Echo.findById(req.params.id);
    if (!echo) {
      return res.status(404).json({ error: "Echo not found" });
    }

    // echo -> its prompt -> its company -> is that company mine?
    const prompt = await Prompt.findById(echo.prompt);
    const company = prompt
      ? await Company.findOne({ _id: prompt.company, owner: req.userId })
      : null;
    if (!company) {
      return res.status(404).json({ error: "Echo not found" });
    }

    res.json(echo);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;