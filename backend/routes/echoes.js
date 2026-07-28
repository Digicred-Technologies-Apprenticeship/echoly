const express = require("express");
const router = express.Router();

const echoes = [
  { id: 1, promptId: 1, engine: "ChatGPT", mentioned: true, sentiment: "positive" },
  { id: 2, promptId: 1, engine: "Gemini", mentioned: false, sentiment: "neutral" }
];

router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  const echo = echoes.find(e => e.id === id);
  if (!echo) {
    return res.status(404).json({ error: "Echo not found" });
  }
  res.json(echo);
});

module.exports = router;

module.exports.echoesData = echoes;