import assert from "node:assert/strict";
import test from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { AssignmentLanguageSection } from "../src/components/Teacher/Assignments/AssignmentLanguageSection";
import { FileSubmissionSection } from "../src/components/Teacher/Assignments/FileSubmissionSection";
import { MoreOptionsGeneral } from "../src/components/Teacher/Assignments/MoreOptionsGeneral";
import QuestionCard from "../src/components/Teacher/Assignments/QuestionCard";

const noop = () => {};

test("both Dynamic switches offer upload help only when uploads block editing", () => {
  const props = {
    question: { id: "q", order: 0, prompt: "Explain", total_points: 1, rubric: [], supporting_content: "" },
    index: 0, totalQuestions: 1, conversation: true,
    onChange: noop, onRubricChange: noop, onAddRubricItem: noop, onRemoveRubricItem: noop,
    onMoveUp: noop, onMoveDown: noop, onDelete: noop,
  };
  for (const state of [{}, { fileSubmissionEnabled: true }, { readOnly: true }, { disabled: true }]) {
    const html = render(h(QuestionCard, { ...props, ...state }));
    const switches = html.match(/<button[^>]*role="switch"[^>]*>/g) ?? [];
    assert.equal(switches.length, 2);
    for (const control of switches) {
      const blocked = !state.fileSubmissionEnabled && !state.readOnly && !state.disabled;
      assert.equal(control.includes('aria-haspopup="dialog"'), blocked);
      assert.equal(control.includes('aria-disabled="true"'), blocked);
      assert.equal(control.includes(' disabled=""'), !!(state.disabled || state.readOnly));
      assert.match(control, /aria-checked="false"/);
    }
  }
});

test("language button exposes the student lock state and becomes static in view mode", () => {
  const props = { preferredLanguage: "hi", setPreferredLanguage: noop, setLockLanguage: noop, loading: false };
  for (const lockLanguage of [false, true]) {
    const html = render(h(AssignmentLanguageSection, { ...props, lockLanguage }));
    assert.match(html, /id="preferredLanguage"[\s\S]*aria-label="Lock language for students"/);
    assert.ok(html.includes(`aria-pressed="${lockLanguage}"`));
  }
  const view = render(h(AssignmentLanguageSection, { ...props, lockLanguage: true, readOnly: true }));
  assert.match(view, /Students cannot change the language/);
  assert.doesNotMatch(view, /aria-pressed=/);
});

test("upload labels explain the purpose and requirement for each activity mode", () => {
  for (const conversation of [true, false]) {
    const html = render(h(FileSubmissionSection, {
      conversation, fileSubmissionEnabled: true, setFileSubmissionEnabled: noop,
      fileAllowMultiple: false, setFileAllowMultiple: noop, fileAllowedTypes: [".pdf"],
      onToggleAllowedFileType: noop, fileInstructions: "", setFileInstructions: noop, loading: false,
    }));
    assert.ok(html.includes(conversation ? "uploaded files in the conversation" : "uploaded files in the activity"));
    assert.match(html, /Students must upload at least one file/);
    assert.match(html, /Allowed file types/);
  }
});

test("ratings follow feedback, display precedes public access, and uploads are absent from Settings", () => {
  const html = render(h(MoreOptionsGeneral, {
    maxAttempts: 3, setMaxAttempts: noop, requireAllAttempts: false, setRequireAllAttempts: noop,
    showRubric: true, setShowRubric: noop, showRubricPoints: true, setShowRubricPoints: noop,
    useStarDisplay: false, setUseStarDisplay: noop, starScale: 5, setStarScale: noop,
    experienceRatingEnabled: true, setExperienceRatingEnabled: noop,
    experienceRatingRequired: false, setExperienceRatingRequired: noop,
    conversationFeedbackEnabled: true, setConversationFeedbackEnabled: noop,
    feedbackRequiresApproval: true, setFeedbackRequiresApproval: noop,
    batchGradeRelease: false, setBatchGradeRelease: noop,
    integritySettings: { allowCopyPaste: true, tabSwitchPolicy: "warn", tabSwitchMaxLeaves: 3 },
    setIntegritySettings: noop, isPublic: false, setIsPublic: noop,
    publicActivity: { id: "sample", draft: true, savedPublic: false },
    responderFieldsConfig: [], setResponderFieldsConfig: noop, loading: false,
  }));
  assert.doesNotMatch(html, /fileSubmissionEnabled/);
  let previous = -1;
  for (const label of [
    "Maximum Attempts", "Student Experience", "Generate feedback and scores",
    "Require teacher review before releasing final scores", "Release timing",
    "Enable Experience Rating", "Require rating",
    "Activity Integrity", "Tab switching", "Display Settings", 'id="isPublic"',
  ]) {
    const index = html.indexOf(label);
    assert.ok(index > previous, `Missing or misplaced control: ${label}`);
    previous = index;
  }
});
