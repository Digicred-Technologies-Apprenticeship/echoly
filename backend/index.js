const express = require("express");

const app = express();
const PORT = 3000;
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Echoly server is alive 🚀", status: "ok" });
});

app.get("/about", (req, res) => {
  res.json({
    name: "Echoly",
    purpose: "Track brand visibility in AI search engines",
    version: "0.1.0"
  });
});

const companiesRouter = require("./routes/companies");

app.use("/api/companies", companiesRouter);

const promptsRouter = require("./routes/prompts");

app.use("/api/prompts", promptsRouter);

const authRouter = require("./routes/auth");

app.use("/api/auth", authRouter);

const echoesRouter = require("./routes/echoes");

app.use("/api/echoes",echoesRouter);

app.listen(PORT, () => {
  console.log(`Echoly backend running at http://localhost:${PORT}`);
});