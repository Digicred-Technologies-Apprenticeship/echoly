# Echoly

**Open-source GEO (Generative Engine Optimization) platform — measure how often
an AI recommends your brand, and who it recommends instead.**

---

## What is Echoly?

People increasingly ask AI assistants what to buy. When Gemini or ChatGPT
answers "what are the best fresh wet food brands for dogs in India", it names
six or seven brands and leaves everyone else out.

Search results have a page two. An AI answer doesn't. If your brand isn't in it,
for that customer you don't exist — and there's no equivalent of a rank tracker
to tell you it's happening.

Echoly asks AI engines the questions your customers actually ask, **without
naming your brand**, then records whether you appeared, where you ranked, and
which of your competitors showed up instead.

## What it actually does

- **GEO score** — the percentage of AI answers that mention your brand. Counts
  only the most recent answer per question.
- **Brand ranking** — not just whether you were mentioned, but your position in
  the list of brands the AI recommended.
- **Competitor detection** — which of the competitors you track appear in each
  answer.
- **Mention and tone** — whether your brand appeared, and whether the
  surrounding language is positive or neutral.
- **Full answer capture** — every AI response is stored unedited, so every
  number can be checked against what the AI actually said.

## Real output

Measured with live Gemini responses:

| Brand | GEO score | Notes |
|---|---|---|
| Hoka | 80% | mentioned in 4 of 5 answers |
| Goofy Tails | 33% | 2 of 6. Ranked **last of 8** on "best fresh wet food", **first of 15** on "best bone broths" |
| Veris | 0% | absent from all 6 workplace-software answers |

The Goofy Tails result is the useful one: the same brand ranks last in the
category where three of its tracked competitors appear, and first in the
category where they don't.

## Tech stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router
- **Backend:** Node.js, Express 5, Mongoose 9
- **Database:** MongoDB Atlas — 5 collections (users, companies, competitors,
  prompts, echoes)
- **Auth:** JWT, bcrypt password hashing, middleware on every non-public route
- **AI engine:** Google Gemini (`gemini-flash-latest`)
- **API:** 18 REST endpoints across 4 route files

## Status

**Working, and running locally.** Backend and frontend are both complete and
functional. Not yet deployed — see Limitations.

## Running it locally

You'll need Node.js 18+, a MongoDB Atlas cluster, and a Google Gemini API key.

```bash
git clone https://github.com/Digicred-Technologies-Apprenticeship/echoly.git
cd echoly

# backend
cd backend
npm install
cp .env.example .env     # then fill in your own values
npm run dev              # http://localhost:3000

# frontend, in a second terminal
cd ../frontend
npm install
npm run dev              # http://localhost:5173
```

`backend/.env` needs four values — see `.env.example`:

```
MONGODB_URI=      your Atlas connection string
PORT=3000
JWT_SECRET=       any long random string
GEMINI_API_KEY=   your Gemini key
```

Then register an account, add a company, add some competitors, write a few
prompts, and run them.

> **Gemini free tier is roughly 20 requests per day, per model, per project.**
> Running 6 prompts costs 6 requests. A new API key in the *same* project does
> not reset the limit — a new project does.

## How the GEO score works

1. Each prompt is sent to the AI the way a real customer would ask it, **without
   naming your brand**. If the brand were in the question the AI would discuss
   it and the score would always be 100%.
2. Every answer is stored, and checked for whether the brand name appears.
3. Score = answers mentioning the brand ÷ total answers.
4. The brands the AI recommended are extracted, giving your position in the list.

## Limitations

Stated plainly, because a measurement tool that overstates itself is worthless.

- **Only Gemini is implemented.** The `engine` field and the isolated AI service
  mean ChatGPT and Perplexity can be added without touching anything else, but
  they are not built. Don't read the architecture as a feature.
- **Sentiment is weak.** It looks for positive words anywhere in the answer, not
  near the brand mention, and never returns `negative`.
- **Brand extraction asks the model** to return brand names as JSON, which works
  across industries. An earlier regex version only worked for the domain it was
  written against. A pattern-matching fallback remains for when the API quota
  runs out — it is less reliable, and `brandSource` on each answer records which
  method was used.
- **AI crawler tracking does not exist.** It was an early plan, never built.
- **Not deployed.** The frontend has hardcoded `localhost:3000` URLs; deploying
  needs a single environment variable.
- **Atlas is open to all IP addresses** for development convenience.
- **One test file**, covering brand extraction: `node services/brands.test.js`
- **No user, traffic or performance figures exist.** Any you see quoted
  elsewhere are not real.

## Next

1. Make it deployable — one `VITE_API_URL` variable
2. Sentiment scoped to the sentence containing the brand
3. A second AI engine
4. Restructure the backend around SOLID principles

## Project

Built by **Ashvini Poonia** as a software development internship project at
Veris. AI assistance was used in development with the supervisor's agreement.

MIT licensed.
