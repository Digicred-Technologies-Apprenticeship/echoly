# Echoly — API reference

18 endpoints across 4 route files, plus 2 utility routes.

**Every endpoint except `register` and `login` requires a bearer token:**

```
Authorization: Bearer <token>
```

The token comes from `POST /api/auth/login` and lasts 7 days. Requests without
a valid one get `401`.

Ownership is checked on every route that touches a company — a company is only
visible to the user whose `owner` field matches the token, so one account can
never read another's data.

---

## Utility — `index.js`

| Method | Path | Purpose |
|---|---|---|
| GET | `/` | Health check. Returns `{ message, status }` |
| GET | `/about` | Name, purpose and version |

## Auth — `routes/auth.js`

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create an account. Body: `name`, `email`, `password`. Returns the user **without** a token |
| POST | `/api/auth/login` | Sign in. Body: `email`, `password`. Returns `token` and `user` |

> Login returns one identical `401 Invalid email or password` for both an
> unknown email and a wrong password, so the API can't be used to discover
> which email addresses are registered.

## Companies — `routes/companies.js`

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/companies` | List the signed-in user's companies |
| POST | `/api/companies` | Add a company. Body: `name`, `industry`, `description` |
| GET | `/api/companies/:id` | One company's details |
| PUT | `/api/companies/:id` | Update name, industry or description |

> There is **no** `DELETE /api/companies/:id`. Companies can't be deleted yet.

### Competitors

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/companies/:id/competitors` | List competitors |
| POST | `/api/companies/:id/competitors` | Add one. Body: `name` |
| DELETE | `/api/companies/:id/competitors/:competitorId` | Remove one |

### Prompts

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/companies/:id/prompts` | List prompts |
| POST | `/api/companies/:id/prompts` | Add one. Body: `text` |
| DELETE | `/api/companies/:id/prompts/:promptId` | Remove a prompt **and its saved answers** |

### Scores and results

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/companies/:id/geoscore` | `{ geoScore, mentionedCount, totalEchoes }`. Counts only the newest answer per prompt |
| GET | `/api/companies/:id/results` | Every prompt with its newest answer, brand list, rank and competitors mentioned |
| POST | `/api/companies/:id/run-all` | Run every prompt. Returns `{ ran, failed, results }` |

> `run-all` works in batches of 3 rather than all at once, because firing them
> together trips the rate limit and they fail together. Each prompt also has a
> 45-second timeout and retries on temporary errors — but **not** on quota
> errors, since waiting cannot return a daily allowance.

## Prompts — `routes/prompts.js`

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/prompts/:id/echoes` | Every saved answer for one prompt |
| POST | `/api/prompts/:id/run` | Run a single prompt against Gemini. Returns the new echo and competitors mentioned |

> Only **Gemini** is implemented. The `engine` field exists so other engines can
> be added, but ChatGPT and Perplexity are not built.

## Echoes — `routes/echoes.js`

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/echoes/:id` | One saved answer |

---

## What an echo contains

| Field | Meaning |
|---|---|
| `prompt` | which question it answers |
| `engine` | always `gemini` for now |
| `responseText` | the AI's full reply, stored unedited |
| `mentioned` | whether the brand name appears |
| `sentiment` | `positive` or `neutral`. Never `negative` — see README limitations |
| `brands` | the brands the AI recommended, in order |
| `brandSource` | `ai` if the model extracted them, `pattern` if the fallback did |
| `createdAt` | used to find the newest answer per prompt |

## Status codes

| Code | When |
|---|---|
| 200 | success |
| 201 | created (register, add company, add prompt, run) |
| 400 | validation failed, or no prompts to run |
| 401 | missing, invalid or expired token; wrong login details |
| 404 | not found, or not owned by this user |
| 500 | server or AI-engine error |
