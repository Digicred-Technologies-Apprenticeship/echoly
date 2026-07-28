const express = require("express");
const router = express.Router();

const companies = [
  { id: 1, name: "StrideFit", industry: "Footwear" },
  { id: 2, name: "ChaiPoint", industry: "Beverages" }
];

router.get("/", (req, res) => {
  res.json(companies);
});

router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  const company = companies.find(c => c.id === id);
  if (!company) {
    return res.status(404).json({ error: "Company not found" });
  }
  res.json(company);
});

router.post("/", (req, res) => {
  const newCompany = {
    id: companies.length + 1,
    name: req.body.name,
    industry: req.body.industry
  };
  companies.push(newCompany);
  res.status(201).json(newCompany);
});

const competitors = [
  { id: 1, name: "Nike", companyId: 1 },
  { id: 2, name: "Adidas", companyId: 1 },
  { id: 3, name: "Tata Tea", companyId: 2 },
  { id: 4, name: "Wagh Bakri", companyId: 2 }
];

router.get("/:id/competitors", (req, res) => {
  const companyId = Number(req.params.id);
  const list = competitors.filter(c => c.companyId === companyId);
  res.json(list);
});

router.get("/:id/geoscore", (req, res) => {
  res.json({ companyId: req.params.id, geoScore: 42, note: "Real scoring comes in Week 5" });
});

router.post("/:id/competitors", (req, res) => {
  const newCompetitor = {
    id: competitors.length + 1,
    name: req.body.name,
    companyId: Number(req.params.id)
  };
  competitors.push(newCompetitor);
  res.status(201).json(newCompetitor);
});

module.exports = router;