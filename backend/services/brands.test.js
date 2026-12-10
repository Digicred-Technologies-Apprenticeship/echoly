// Quick check for the brand extractor, using the shape of answer that broke
// it: workplace-software prose with bold sub-headings inside each section.
//
//   node services/brands.test.js

const { extractBrands } = require("./brands");

// Modelled on the real Gemini answer that produced "Integrations", "Pros" and
// "Compliance & Legal" in the brand list.
const workplaceAnswer = `
Choosing a visitor management system depends on your needs.

### 1. **Envoy**
Envoy is the market leader for modern offices.
**Pros**
*   Clean interface
*   Strong mobile app
**Integrations**
Works with Slack and Google Workspace.
**Hardware Requirements**
An iPad and a badge printer.

### 2. **Eptura (formerly Proxyclick)**
Good for enterprise and multi-site.
**Notification Channels**
Email, SMS and Slack.
**Compliance & Legal**
Handles GDPR and visitor agreements.

### 3. **SwipedOn**
Simple and affordable for smaller teams.
**Drawback**
Fewer enterprise features.

### 4. **Sine**
Strong in construction and logistics.
**Deep PACS Integration**
Connects to physical access control.
**Automated Provisioning**
Creates badges automatically.

### Audit-Proof Compliance
Most tools now offer this.

### Watchlist & Denied-Party Screening
An enterprise feature.
`;

// The pet-food shape the original version was built for. Must still work.
const petFoodAnswer = `
Here are the best options:

*   **Royal Canin:** widely available and vet recommended.
*   **Doggie Dabbas:** fresh food, Mumbai based.
*   **Drools:** budget friendly.

### Tips to remember
*   **Transition slowly:** mix over a week.
`;

function check(label, got, shouldInclude, shouldExclude) {
  console.log(`\n${label}`);
  console.log("  extracted:", got.length ? got.join(" | ") : "(nothing)");

  let pass = true;

  for (const want of shouldInclude) {
    const found = got.some((b) => b.toLowerCase().includes(want.toLowerCase()));
    if (!found) {
      console.log(`  MISSING  "${want}"`);
      pass = false;
    }
  }

  for (const junk of shouldExclude) {
    const found = got.some((b) => b.toLowerCase().includes(junk.toLowerCase()));
    if (found) {
      console.log(`  LEAKED   "${junk}"`);
      pass = false;
    }
  }

  console.log(pass ? "  PASS" : "  FAIL");
  return pass;
}

const a = check(
  "Workplace software answer",
  extractBrands(workplaceAnswer),
  ["Envoy", "Eptura", "SwipedOn", "Sine"],
  [
    "Pros",
    "Integrations",
    "Hardware Requirements",
    "Notification Channels",
    "Compliance & Legal",
    "Drawback",
    "Deep PACS Integration",
    "Automated Provisioning",
    "Audit-Proof Compliance",
    "Watchlist",
  ]
);

const b = check(
  "Pet food answer (the original case)",
  extractBrands(petFoodAnswer),
  ["Royal Canin", "Doggie Dabbas", "Drools"],
  ["Transition", "Tips"]
);

const c = check("Empty input", extractBrands(""), [], []);

console.log(a && b && c ? "\nALL PASS\n" : "\nSOME FAILED\n");
process.exit(a && b && c ? 0 : 1);
