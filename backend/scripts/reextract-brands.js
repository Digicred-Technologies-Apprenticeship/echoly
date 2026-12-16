// Re-reads the brand names out of answers that are ALREADY saved.
//
// WHY THIS EXISTS
// The stored `responseText` for every echo is still perfectly good - it is
// exactly what the AI replied. What was wrong was the brand list extracted
// from it. So there is no need to ask the AI the questions again: we only
// need to re-read the answers we already have.
//
// Cost: one API call per echo, instead of two (ask + extract) if we re-ran
// everything from scratch. On a 20-a-day free tier that difference matters.
//
//   node scripts/reextract-brands.js            re-do everything not yet done by AI
//   node scripts/reextract-brands.js --all      re-do every echo, even AI ones
//   node scripts/reextract-brands.js --limit 3  stop after 3, to test cheaply
//   node scripts/reextract-brands.js --dry-run  show what would change, no API calls

require("dotenv").config();
const mongoose = require("mongoose");
const Echo = require("../models/Echo");
const Prompt = require("../models/Prompt");
const Company = require("../models/Company");
const { extractBrandsWithAI } = require("../services/ai");

const args = process.argv.slice(2);
const redoAll = args.includes("--all");
const dryRun = args.includes("--dry-run");

// Reads the value after a flag. Collects every word up to the next flag, so
// a multi-word name survives whatever the shell does with the quotes -
// PowerShell, for instance, splits `--company "Goofy Tails"` into two words.
function flag(name) {
  const i = args.indexOf(name);
  if (i === -1) return null;
  const parts = [];
  for (let j = i + 1; j < args.length && !args[j].startsWith("--"); j++) {
    parts.push(args[j]);
  }
  return parts.length ? parts.join(" ") : null;
}

const limit = flag("--limit") ? Number(flag("--limit")) : Infinity;
const companyName = flag("--company");
// Specific echoes only, so a limited daily quota can be spent on the ones
// that actually need redoing rather than on answers already done correctly.
const ids = flag("--ids") ? flag("--ids").split(/[\s,]+/).filter(Boolean) : null;

// Be polite to the API between calls.
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB\n");

  const query = redoAll || ids ? {} : { brandSource: { $ne: "ai" } };

  if (ids) {
    query._id = { $in: ids };
    console.log(`Targeting ${ids.length} specific echo(es)`);
  }

  // Narrow to one company, so a 20-a-day quota can be spent where it matters.
  if (companyName) {
    const company = await Company.findOne({
      name: new RegExp(companyName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"),
    });
    if (!company) {
      console.error(`No company named "${companyName}".`);
      await mongoose.disconnect();
      return;
    }
    const prompts = await Prompt.find({ company: company._id });
    query.prompt = { $in: prompts.map((p) => p._id) };
    console.log(`Filtered to "${company.name}" (${prompts.length} prompts)`);
  }

  const echoes = await Echo.find(query).sort({ createdAt: 1 });

  console.log(`${echoes.length} echo(es) to process` + (redoAll ? " (--all)" : ""));
  if (dryRun) console.log("DRY RUN - no API calls, nothing saved");
  console.log("");

  let done = 0;
  let failed = 0;

  for (const echo of echoes) {
    if (done >= limit) {
      console.log(`\nStopping at --limit ${limit}.`);
      break;
    }

    const before = echo.brands || [];
    console.log(`--- echo ${echo._id} (saved ${echo.createdAt.toISOString().slice(0, 10)})`);
    console.log(`    before: ${before.length ? before.join(" | ") : "(none)"}`);

    if (dryRun) {
      console.log("    after : (dry run)\n");
      done++;
      continue;
    }

    try {
      const brands = await extractBrandsWithAI(echo.responseText);
      echo.brands = brands;
      echo.brandSource = "ai";
      await echo.save();

      console.log(`    after : ${brands.length ? brands.join(" | ") : "(none)"}`);
      console.log(`    saved, ${before.length} -> ${brands.length} names\n`);
      done++;
      await pause(1200);
    } catch (err) {
      failed++;
      console.error(`    FAILED: ${err.message}`);

      // A quota block will not clear by trying the next one, so stop early
      // rather than burning the remaining echoes on the same error.
      if (/quota|429|RESOURCE_EXHAUSTED/i.test(err.message)) {
        console.error("\nDaily quota reached. Stopping.");
        console.error("Either wait for the reset, or create a NEW Gemini project");
        console.error("(a new key in the same project does not reset the quota).");
        break;
      }
      console.error("");
    }
  }

  console.log(`\nDone. ${done} updated, ${failed} failed.`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Script failed:", err.message);
  process.exit(1);
});
