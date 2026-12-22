import assert from "node:assert/strict";
import test from "node:test";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getClassAiManagementData } from "../src/lib/ai/metering/classAiManagementData";
import { resolveClassSettingsViewer } from "../src/lib/settings/classViewerRole";

function fixture(rows: Record<string, object[]>) {
  const calls: string[] = [];
  const db = {
    from(table: string) {
      calls.push(table);
      const data = rows[table] ?? [];
      return {
        data, error: null,
        select() { return this; },
        eq() { return this; },
        neq() { return this; },
        in() { return this; },
        order() { return this; },
        limit() { return this; },
        maybeSingle() { return { data: data[0] ?? null, error: null }; },
      };
    },
  } as unknown as SupabaseClient;
  return { db, calls };
}

test("settings keep admin precedence and avoid repeating the class lookup", async () => {
  const row = { id: "class", institution_id: "school" };
  const rows = {
    classes: [row], platform_super_admins: [{}], institution_members: [{}],
    class_teachers: [{ role: "co-teacher" }],
  };
  for (const [table, role] of [
    ["platform_super_admins", "super_admin"],
    ["institution_members", "institution_admin"],
    ["class_teachers", "class_co_teacher"],
    ["classes", "viewer"],
  ] as const) {
    const { db, calls } = fixture(rows);
    assert.equal((await resolveClassSettingsViewer(db, "user", row)).viewerRole, role);
    assert.ok(!calls.includes("classes"));
    assert.equal((await resolveClassSettingsViewer(db, "user", "class")).viewerRole, role);
    assert.equal(calls.filter(name => name === "classes").length, 1);
    rows[table].length = 0;
  }
});

test("settings load access and usage only on the matching tab", async () => {
  const input = { classId: "class", institutionId: "school" };
  for (const settingsTab of [undefined, "ai", "analytics"]) {
    const { db, calls } = fixture({
      ai_credit_wallets: [{ id: "wallet", enforcement: "block" }],
      ai_class_settings: [{ ai_access_enabled: false }],
    });
    const data = await getClassAiManagementData(db, { ...input, settingsTab });
    assert.ok(data.hasWallet);
    assert.equal(data.classAccessEnabled, settingsTab === "ai" ? false : undefined);
    assert.equal(calls.includes("ai_credit_balances"), settingsTab === "ai");
    assert.equal(calls.includes("ai_usage_counters"), settingsTab === "analytics");
    assert.equal(calls.includes("ai_credit_transactions"), settingsTab === "analytics");
    if (!settingsTab) assert.deepEqual(calls, ["ai_credit_wallets"]);
  }
  const { db, calls } = fixture({});
  assert.equal((await getClassAiManagementData(db, { ...input, settingsTab: "analytics" })).hasWallet, false);
  assert.ok(!calls.includes("ai_credit_transactions"));
});
