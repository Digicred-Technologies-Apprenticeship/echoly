// Pulls brand names out of an AI answer, in the order the AI listed them.
//
// WHY THIS WAS REWRITTEN
// The first version assumed "a line starting with bold text is a brand".
// That was true for the pet-food answers it was built against, where Gemini
// wrote "*   **Royal Canin:**". It was false for workplace software, where
// Gemini writes "**Integrations**" and "**Pros**" as sub-headings inside each
// section - so the list filled up with "Hardware Requirements" and
// "Compliance & Legal" instead of company names.
//
// The old filter words were pet-food specific too ("top vet lines",
// "indian kitchen", "skin & coat"), so it could only ever work for one topic.
//
// THE RULES NOW, and they are deliberately domain-neutral:
//   1. A brand must be introduced as a list item - a number or a bullet.
//      Sub-headings are usually bare bold text with no marker, so this alone
//      removes most of the noise.
//   2. A brand is short. More than five words is a sentence, not a name.
//   3. A brand does not END in a generic noun. "Deep PACS Integration",
//      "Escort Logic" and "Audit-Proof Compliance" are section titles;
//      "Envoy", "Eptura" and "SwipedOn" are brands. Checking the last word
//      catches this without knowing anything about the industry.
//   4. A brand is not made entirely of generic words.
//   5. A brand starts with a capital letter or a digit-led name.
//
// Known limit, worth saying out loud: this is still pattern matching over
// prose. The robust version is to ask the model itself to return the brand
// names as JSON. That costs one extra API call per answer, which matters on a
// free tier, so it is the next step rather than this one.

// Nouns that commonly END a section heading. A brand almost never does.
const GENERIC_TAIL = new Set([
  "integration", "integrations", "requirement", "requirements", "channel",
  "channels", "compliance", "legal", "security", "hardware", "software",
  "support", "benefit", "benefits", "drawback", "drawbacks", "limitation",
  "limitations", "consideration", "considerations", "feature", "features",
  "pricing", "price", "prices", "cost", "costs", "pros", "cons", "overview",
  "summary", "conclusion", "verdict", "recommendation", "recommendations",
  "takeaway", "takeaways", "note", "notes", "tip", "tips", "caveat",
  "caveats", "option", "options", "alternative", "alternatives",
  "comparison", "criteria", "logic", "engine", "screening", "provisioning",
  "biometrics", "privacy", "scalability", "usability", "reliability",
  "performance", "analytics", "reporting", "automation", "onboarding",
  "management", "deployment", "implementation", "workflow", "workflows",
  "experience", "capability", "capabilities", "functionality", "api", "apis",
  "cases", "usability", "accessibility", "architecture", "infrastructure",
  "setup", "configuration", "customization", "customisation", "scale",
  "trial", "plan", "plans", "tier", "tiers", "model", "models",
]);

// Words that are generic wherever they appear in a heading.
const GENERIC_ANY = new Set([
  ...GENERIC_TAIL,
  "best", "top", "key", "why", "how", "what", "when", "where", "who",
  "important", "final", "overall", "general", "common", "typical", "main",
  "primary", "core", "basic", "advanced", "additional", "other", "more",
  "less", "good", "great", "ideal", "suitable", "recommended", "popular",
  "leading", "major", "notable", "honourable", "honorable", "mention",
  "mentions", "choice", "choices", "pick", "picks", "winner", "runner",
  "up", "and", "or", "the", "of", "for", "with", "to", "in", "a", "an",
  "automated", "deep", "global", "data", "audit", "proof", "zero", "touch",
  "watchlist", "denied", "party", "escort", "visitor", "visitors",
]);

// Once the answer reaches a closing section, the brand list is over.
// Anything bold after "Tips to remember" is advice, not a company.
const CLOSING_HEADING =
  /\b(tips?|avoid|conclusion|summary|final|takeaways?|notes?|recommendations?|how to|what to|things to|remember|caveats?|disclaimer|verdict)\b/i;

const WORD_SPLIT = /[\s&/,-]+/;

function words(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s&/,-]/g, "")
    .split(WORD_SPLIT)
    .filter(Boolean);
}

function looksLikeHeading(name) {
  const parts = words(name);
  if (parts.length === 0) return true;
  if (parts.length > 5) return true; // rule 2: brands are short

  // rule 3: a generic noun at the end means it's a section title
  if (GENERIC_TAIL.has(parts[parts.length - 1])) return true;

  // rule 4: nothing but generic vocabulary
  if (parts.every((w) => GENERIC_ANY.has(w))) return true;

  // rule 5: must look like a name, not a sentence fragment
  if (!/^[A-Z0-9]/.test(name.trim())) return true;

  // rule 6: brands don't end in an adverb. "Transition slowly" is an
  // instruction; no company is called that.
  if (/ly$/.test(parts[parts.length - 1]) && parts.length > 1) return true;

  return false;
}

function extractBrands(text) {
  if (!text) return [];

  const brands = [];

  for (const line of text.split("\n")) {
    // Stop at a closing section - no brands are introduced after it.
    const isHeading = /^\s*#{1,6}\s/.test(line) || /^\s*\*\*[^*]+\*\*\s*$/.test(line);
    if (isHeading && CLOSING_HEADING.test(line)) break;

    // Two shapes count as introducing a brand:
    //   numbered  "### 1. **Envoy**"  or  "2) Eptura"   - bold optional
    //   bulleted  "*   **Royal Canin:**"                - bold REQUIRED
    //
    // Bold is required on bullets because plain bullets are feature lists
    // ("* Clean interface") sitting inside a brand's own section.
    const numbered = line.match(/^\s*(?:#{1,6}\s*)?\d+[.)]\s+(?:\*\*)?([^*\n:]{2,70})/);
    const bulleted = line.match(/^\s*[*\-•]\s+\*\*([^*\n]{2,70})\*\*/);

    const m = numbered || bulleted;
    if (!m) continue;

    let name = m[1].trim();
    name = name.replace(/\*+$/, "").trim(); // stray bold markers
    name = name.replace(/[:：]\s*$/, "").trim(); // trailing colon
    name = name.replace(/\s*[([].*$/, "").trim(); // " (extra detail)"
    name = name.replace(/\s+[-–—]\s+.*$/, "").trim(); // " - description"

    if (!name || looksLikeHeading(name)) continue;
    if (brands.some((b) => b.toLowerCase() === name.toLowerCase())) continue;

    brands.push(name);
    if (brands.length >= 12) break; // no real answer lists more than this
  }

  return brands;
}

// The function the rest of the app should call.
//
// Asks the model first, because only the model can tell a brand from a
// category heading. Falls back to the pattern matcher above if that call
// fails - usually the daily quota - so a run still produces something useful
// instead of nothing.
async function getBrands(answerText) {
  if (!answerText) return { brands: [], source: "none" };

  try {
    // required lazily so this file can still be unit-tested without an API key
    const { extractBrandsWithAI } = require("./ai");
    const brands = await extractBrandsWithAI(answerText);
    return { brands, source: "ai" };
  } catch (err) {
    console.warn("Brand extraction fell back to pattern matching:", err.message);
    return { brands: extractBrands(answerText), source: "pattern" };
  }
}

module.exports = { extractBrands, getBrands };
