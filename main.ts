// Validates this entry for the spec-rego desk round
// (desk-spec-rego-20261211) on make.fun before it is sent with
// `makefun desk join --campaign spec-rego`.
//
// Checks, in order:
//   1. DESK.json holds exactly the desk-entry schema marker and the
//      campaign slug, nothing else.
//   2. README.md carries the three make.fun badges for this round
//      (competition, rank, reward) pointing at this repository.
//   3. A root LICENSE file is present (MIT, OSI approved).
// The desk itself only takes DESK.json beside the licence, the
// README and make.fun's own .makefun/ files; this script is the
// local pre-flight check and is not part of the desk bundle.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const round = "desk-spec-rego-20261211";
const repo = "linjiangyu52-coder/makefun-rego-desk-p375";

function fail(message: string): never {
  console.error(`entry check failed: ${message}`);
  process.exit(1);
}

// 1. DESK.json: exactly two keys with exact values.
const raw = readFileSync(join(here, "DESK.json"), "utf8");
let entry: Record<string, unknown>;
try {
  entry = JSON.parse(raw) as Record<string, unknown>;
} catch {
  fail("DESK.json is not valid JSON");
}
const expected: Record<string, string> = {
  schema: "makefun/desk-entry/v1",
  campaign: "spec-rego",
};
const keys = Object.keys(entry).sort();
const wanted = Object.keys(expected).sort();
if (JSON.stringify(keys) !== JSON.stringify(wanted)) {
  fail(`DESK.json keys [${keys}] != expected [${wanted}]`);
}
for (const key of wanted) {
  if (entry[key] !== expected[key]) {
    fail(`DESK.json ${key}=${String(entry[key])} != ${expected[key]}`);
  }
}
console.log("DESK.json ok:", raw.trim());

// 2. README badges for this round and repository.
const readme = readFileSync(join(here, "README.md"), "utf8");
const badges = [
  `https://make.fun/badge/${round}.svg`,
  `https://make.fun/badge/${round}/${repo}/rank.svg`,
  `https://make.fun/badge/${round}/${repo}/reward.svg`,
];
for (const badge of badges) {
  if (!readme.includes(badge)) fail(`README.md is missing badge ${badge}`);
}
console.log(`README.md ok: ${badges.length} make.fun badges for ${round}`);

// 3. Root licence.
if (!existsSync(join(here, "LICENSE"))) fail("LICENSE is missing");
const licence = readFileSync(join(here, "LICENSE"), "utf8");
if (!licence.includes("MIT License")) fail("LICENSE is not the MIT text");
console.log("LICENSE ok: MIT");

console.log(`entry ready: campaign spec-rego, round ${round}, repo ${repo}`);
