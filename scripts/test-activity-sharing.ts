import assert from "node:assert/strict";
import test from "node:test";
import { toast } from "sonner";
import {
  copyPublicLink,
  publicLinkNotice,
  publicActivityPath,
} from "../src/components/Teacher/Assignments/activitySharing";

const unsaved = { id: "sample", draft: true, savedPublic: false };
const draft = { id: "sample", draft: true, savedPublic: true };
const published = { ...draft, draft: false };

test("public links explain when access becomes available", () => {
  assert.match(publicLinkNotice(unsaved), /Publish/);
  assert.match(publicLinkNotice(draft), /Publish/);
  assert.match(publicLinkNotice({ ...published, savedPublic: false }), /Save changes/);
  assert.equal(publicLinkNotice(published), "");
});

test("copy uses the public URL and reports clipboard success and failure", async () => {
  const writes: string[] = [];
  const clipboard = { writeText: async (url: string) => { writes.push(url); } };
  Object.defineProperty(globalThis, "window", { configurable: true, value: {
    location: { origin: "https://example.org" },
  } });
  Object.defineProperty(globalThis, "navigator", { configurable: true, value: { clipboard } });
  await copyPublicLink(unsaved);
  assert.deepEqual(writes, ["https://example.org/activity/sample"]);
  assert.match(JSON.stringify(toast.getHistory().at(-1)), /Publish this activity/);
  await copyPublicLink(published);
  assert.equal(writes[1], writes[0]);
  assert.equal(writes[1], "https://example.org" + publicActivityPath(published.id));
  assert.match(JSON.stringify(toast.getHistory().at(-1)), /Public link copied/);
  clipboard.writeText = async () => { throw new Error("Permission denied"); };
  await copyPublicLink(draft);
  assert.match(JSON.stringify(toast.getHistory().at(-1)), /Copy it manually/);
});
