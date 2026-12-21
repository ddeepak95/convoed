import { test } from "node:test";
import assert from "node:assert/strict";
import { listSettings, SETTINGS_REGISTRY } from "../src/lib/settings/registry";
import {
  canViewAdminClassSettings,
  canViewClassOverrideSections,
  listVisibleSettings,
  type ViewerRole,
} from "../src/lib/settings/capabilities";
import { mergeClassSetting, type SettingRow } from "../src/lib/settings/resolve";

const def = SETTINGS_REGISTRY.allowed_content_types;

test("only institution and platform admins see Groups and admin-only class settings", () => {
  const roles: Record<ViewerRole, boolean> = {
    super_admin: true,
    institution_admin: true,
    class_owner: false,
    class_teacher_co_owner: false,
    class_teacher_admin: false,
    class_co_teacher: false,
    viewer: false,
  };
  const restricted = [
    "allow_chatbot_images", "allowed_content_types",
    "enable_bulk_feedback_approval", "show_students_analytics_tab",
  ];
  for (const role of Object.keys(roles) as ViewerRole[]) {
    assert.equal(canViewAdminClassSettings(role), roles[role], role);
    const rows = listVisibleSettings("class", role);
    assert.deepEqual(rows.map(row => row.key).sort(), roles[role] ? restricted : [], role);
    for (const allowChildOverride of [true, false]) {
      const showCard = rows.length > 0 && canViewClassOverrideSections(role, allowChildOverride);
      assert.equal(showCard, roles[role], role);
    }
    assert.deepEqual(listVisibleSettings("institution", role), listSettings("institution"));
  }
});

const row = (scope: "institution" | "class", value: string[]): SettingRow => ({
  scope, scope_id: "id", key: def.key, value,
  allow_admin_edit: true, allow_child_override: false, updated_by: null, updated_at: "",
});

test("class content type overrides replace inherited values", () => {
  const institution = row("institution", ["learning_content"]);
  assert.deepEqual(mergeClassSetting(def, institution, null).value, ["learning_content"]);
  assert.deepEqual(mergeClassSetting(def, institution, row("class", ["chatbot", "learning_content"])).value, ["chatbot", "learning_content"]);
  assert.deepEqual(mergeClassSetting(def, institution, row("class", ["chatbot"])).value, ["chatbot"]);
  assert.deepEqual(mergeClassSetting(def, institution, row("class", [])).value, []);
  assert.deepEqual(mergeClassSetting(def, null, null).value, def.default);
});
