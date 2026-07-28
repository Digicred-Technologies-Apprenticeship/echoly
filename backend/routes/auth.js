const express = require("express");
const router = express.Router();

router.post("/register", (req, res) => {
  res.status(201).json({
    message: "Register coming soon",
    receivedName: req.body.name,
    receivedEmail: req.body.email
  });
});

router.post("/login",(req, res)=> { 
    res.json({ message :  "Login coming soon", receivedEmail: req.body.email }); 
});

module.exports = router;