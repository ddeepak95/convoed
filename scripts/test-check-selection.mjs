import assert from "node:assert/strict";
import { test } from "node:test";
import { selectChecks } from "./select-checks.mjs";

const available = ["chatbots", "chatbot-public-api", "activity-authoring", "future-suite"];
const select = (...files) => selectChecks(files, available, false);

test("docs and ordinary UI edits avoid integration tests", () => {
  assert.deepEqual(select("README.md", "dev-docs/agents/testing.md"), new Set(["docs"]));
  assert.deepEqual(select("src/components/ui/button.tsx"), new Set(["code"]));
  assert.deepEqual(select("src/components/Shared/KonvoVoice/UserInputPanel.tsx"), new Set(["code", "chatbots"]));
});

test("combined changes select relevant checks once", () => {
  assert.deepEqual(select("supabase/migrations/change.sql", "src/lib/classTeacherAccess.ts",
    "src/lib/activityAuthoring.ts", "scripts/test-activity-authoring.ts"),
    new Set(["db", "code", "activity-authoring"]));
});

test("explicit checks supplement automatic choices and reject typos", () => {
  assert.deepEqual(selectChecks(["README.md"], available, false, ["chatbots"]), new Set(["docs", "chatbots"]));
  assert.throws(() => selectChecks([], available, false, ["typo"]), /Unknown check/);
});

test("merge includes newly discovered suites even without path rules", () => {
  const full = selectChecks([], available, true);
  for (const name of [...available, "code", "docs", "db", "locales"]) assert.ok(full.has(name));
});
