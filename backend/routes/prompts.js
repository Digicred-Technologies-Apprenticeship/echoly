const express = require("express");
const router = express.Router();
const { echoesData } = require("./echoes");

const prompts = [
  { id: 1, text: "What are the best running shoes for beginners?", companyId: 1 },
  { id: 2, text: "Which chai brands are most popular in India?", companyId: 2 }
];

router.get("/", (req, res) => {
  res.json(prompts);
});

router.get("/:id/echoes", (req, res) => {
  const promptId = Number(req.params.id);
  const list = echoesData.filter(e => e.promptId === promptId);
  res.json(list);
});

router.post("/", (req, res) => {
  const newPrompt = {
    id: prompts.length + 1,
    text: req.body.text,
    companyId: req.body.companyId
  };
  prompts.push(newPrompt);
  res.status(201).json(newPrompt);
});
router.post("/:id/run", (req, res) => {
  res.json({ message: "Prompt run coming soon", promptId: req.params.id });
});

module.exports = router;