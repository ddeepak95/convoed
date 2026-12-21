import assert from "node:assert/strict";
import test from "node:test";
import {
  initialMagicDialog,
  magicDialogFrames,
  magicDialogReducer as transition,
} from "../src/components/Shared/magicDialog";

test("dialog motion lands on the measured footer button without stretching", () => {
  const button = { left: 20, top: 700, width: 160, height: 36 };
  for (const dialog of [
    { left: 300, top: 200, width: 640, height: 240 },
    { left: 0, top: 100, width: 320, height: 600 },
  ]) {
    const frames = magicDialogFrames(dialog, button);
    const end = frames[frames.length - 1];
    const scale = button.width / dialog.width;
    const x = 100 - (dialog.left + dialog.width / 2);
    const y = 718 - (dialog.top + dialog.height / 2);
    assert.equal(end.transform, `translate(${x}px, ${y}px) scale(${scale})`);
    const inset = (dialog.height - button.height / scale) / 2;
    assert.equal(end.clipPath, `inset(${inset}px 0px round ${6 / scale}px)`);
    assert.equal(frames[0].opacity, 1);
    assert.equal(end.opacity, 0);
  }
});

test("new forms open once and allow manual entry and later generation", () => {
  const start = initialMagicDialog("create");
  assert.deepEqual(start, { open: true, step: "welcome" });
  const manual = transition(start, "close");
  assert.equal(manual.open, false);
  const reopened = transition(manual, "open");
  assert.deepEqual(reopened, { open: true, step: "create" });
  assert.deepEqual(transition(transition(reopened, "close"), "open"), reopened);
  assert.equal(transition(reopened, "clarify").step, "clarify");
  assert.equal(transition(reopened, "applied").step, "completed");
});

test("first applied generation waits for dismissal, including after clarification", () => {
  const start = initialMagicDialog("create");
  const clarification = transition(start, "clarify");
  assert.deepEqual(clarification, { open: true, step: "clarify" });
  for (const state of [start, clarification]) {
    const completed = transition(state, "applied");
    assert.deepEqual(completed, { open: true, step: "completed" });
    const closed = transition(completed, "close");
    assert.equal(closed.open, false);
    assert.deepEqual(transition(closed, "open"), { open: true, step: "edit" });
  }
});

test("existing editors stay closed until requested and keep revisions in chat", () => {
  const edit = initialMagicDialog("edit");
  assert.equal(edit.open, false);
  const chat = transition(edit, "open");
  assert.deepEqual(chat, { open: true, step: "edit" });
  assert.deepEqual(transition(chat, "clarify"), chat);
  assert.deepEqual(transition(chat, "applied"), chat);
});
