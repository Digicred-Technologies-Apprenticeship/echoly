// Pulls the brand names out of an AI answer, in the order the AI listed them.
// Looks for lines that START with a bold name, e.g. "### 1. **Doggie Dabbas**" or "*   **Royal Canin:**"
const LABELS =
  /^(best for|why|key|format|caution|how to use|storage|transition|delivery|offerings?|ingredients?|preservation|philosophy|top vet lines?|note|tip|buying tips?|what to|vet recommendation)/i;

const STOP = /(tips|avoid|what to|look out|buying|bonus|indian kitchen)/i;

function extractBrands(text) {
  const brands = [];
  for (const line of text.split("\n")) {
    // stop at the closing sections ("Tips...", "What to avoid...") - no more brands after that
    if (/^\s*#{1,6}\s/.test(line) && STOP.test(line)) break;
    const m = line.match(/^\s*(?:#{1,6}\s*)?(?:[*\-•]\s+|\d+\.\s+)*\*\*([^*]{2,70})\*\*/);
    if (!m) continue;
    let name = m[1].trim().replace(/[:：]\s*$/, "").trim(); // drop trailing colon
    name = name.replace(/\s*[\(\[].*$/, "").trim(); // cut " (extras)"
    if (!name || LABELS.test(name)) continue; // labels like "Best for:"
    if (/^(part\s*\d|\d+\.)/i.test(name)) continue; // headings like "1. Skin & Coat"
    if (/\b(best|avoid|bonus|tips?)\b/i.test(name)) continue; // headings like "Treats to Strictly Avoid"
    if (!brands.includes(name)) brands.push(name);
  }
  return brands;
}

module.exports = { extractBrands };