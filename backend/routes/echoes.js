const express = require("express");
const router = express.Router();
const Echo = require("../models/Echo");
const auth = require("../middleware/auth");

router.get("/:id", auth, async (req, res) => {
  try {
    const echo = await Echo.findById(req.params.id);
    if (!echo) {
      return res.status(404).json({ error: "Echo not found" });
    }
    res.json(echo);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;