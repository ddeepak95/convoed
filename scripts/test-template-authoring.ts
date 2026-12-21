import { templateFeedbackEnabled } from "../src/lib/activityTypes/types";
import { cleanLegacyBotConfig } from "../src/lib/legacyLanguageSupport";
import { interpolatePrompt } from "../src/lib/promptInterpolation";
import assert from "node:assert/strict";
import test from "node:test";
import { registryToDefinition } from "../src/lib/activityTypes/templates";
import {
  applyTemplateEdits,
  decodeTemplateEdits,
  newTemplateDraft,
  templateAuthoringResponse,
  tutorStyleInstruction,
} from "../src/lib/templates/authoring";
import { initialTrialExample } from "../src/lib/templates/trial";
import { buildValidatableFields } from "../src/components/Platform/Templates/templatePromptFields";
import {
  fromEditorDefinition,
  toEditorDefinition,
} from "../src/components/Teacher/Templates/adapters";

const definition = registryToDefinition("learning");
const form = { name: "Socratic discussion", description: "", definition };

const unchanged = {
  textFields: [],
  availableActions: null,
  previewRubric: null,
  feedbackFocusAreas: null,
};

test("Magic Create starts without optional actions and leaves manual defaults intact", () => {
  for (const kind of ["learning", "speaking_practice"] as const) {
    const original = registryToDefinition(kind);
    const draft = newTemplateDraft({ ...form, definition: original });
    const result = applyTemplateEdits(draft, decodeTemplateEdits(unchanged));
    assert.deepEqual(result.definition.defaults?.multimodal?.availableActions, []);
    assert.deepEqual(result.definition.actionGuidance, {});
    assert.deepEqual(original, registryToDefinition(kind));
  }
});

test("only selected actions receive guidance and survive editing and saving", () => {
  const changes = decodeTemplateEdits({
    ...unchanged,
    availableActions: ["mcq", "mcq"],
    textFields: [
      { field: "actionGuidance.mcq", value: "Ask one question." },
      { field: "actionGuidance.display_content", value: "Show a diagram." },
    ],
  });
  const quiz = applyTemplateEdits(newTemplateDraft(form), changes);
  const revised = applyTemplateEdits(quiz, decodeTemplateEdits({
    ...unchanged, textFields: [{ field: "name", value: "Quiz" }],
  }));
  const saved = fromEditorDefinition(toEditorDefinition(revised.definition), revised.definition);
  assert.deepEqual(saved.defaults?.multimodal?.availableActions, ["mcq"]);
  assert.deepEqual(revised.definition.actionGuidance, { mcq: "Ask one question." });
  const disabled = applyTemplateEdits(revised, decodeTemplateEdits({
    ...unchanged, availableActions: [],
  }));
  assert.deepEqual(disabled.definition.defaults?.multimodal?.availableActions, []);
  assert.equal(templateAuthoringResponse.safeParse({
    summary: "Changed", changes: { ...unchanged, availableActions: ["video"] },
  }).success, false);
});

test("tutor instructions cover concise replies and both greetings", () => {
  assert.match(tutorStyleInstruction, /one to three short sentences/);
  assert.match(tutorStyleInstruction, /initial and subsequent greetings short/);
});

test("multimodal grading follows the template and preserves hidden fields during AI edits", () => {
  const editor = toEditorDefinition(definition);
  assert.equal(templateFeedbackEnabled(editor.defaults), true);
  editor.defaults.multimodal.feedbackEnabled = false;
  editor.evaluationPrompt = "{{unknown_hidden_variable}}";
  const saved = fromEditorDefinition(editor, definition);
  const revised = applyTemplateEdits({ ...form, definition: saved }, {
    evaluationPrompt: "Replace", evaluationSystemPersona: "Replace", defaultFeedbackFocusAreas: [],
  });
  const copy = toEditorDefinition(revised.definition);
  assert.equal(templateFeedbackEnabled(copy.defaults), false);
  assert.equal(copy.evaluationPrompt, editor.evaluationPrompt);
  assert.equal(copy.evaluationSystemPersona, editor.evaluationSystemPersona);
  assert.deepEqual(copy.defaultFeedbackFocusAreas, editor.defaultFeedbackFocusAreas);
  assert.ok(!buildValidatableFields(copy).some(field => field.id.startsWith("evaluation")));
  for (const mode of ["voice", "static_text"] as const) {
    copy.defaults.interactionType = mode;
    assert.equal(templateFeedbackEnabled(copy.defaults), true);
    assert.ok(buildValidatableFields(copy).some(field => field.id === "evaluationPrompt"));
  }
  copy.defaults.interactionType = "multimodal";
  assert.equal(templateFeedbackEnabled(copy.defaults), false);
  copy.defaults.multimodal.feedbackEnabled = true;
  assert.equal(buildValidatableFields(copy).find(field => field.id === "evaluationPrompt")?.value, editor.evaluationPrompt);
});

test("retired settings and prompt variables disappear without changing primary language or actions", () => {
  const legacy = registryToDefinition("speaking_practice");
  const prompt = "Speak {{language}}.{{#if support_language}}Use {{support_language}}{{/if}}{{support_language}}";
  legacy.evaluationPrompt = prompt;
  legacy.conversationStart.first_question = prompt;
  Object.assign(legacy, { languageSupportDirective: "Legacy help" });
  Object.assign(legacy.defaults.multimodal!, { languageSupportEnabled: true });
  const editor = toEditorDefinition(legacy);
  const saved = fromEditorDefinition(editor, legacy);
  assert.equal(saved.evaluationPrompt, "Speak {{language}}.");
  assert.equal(saved.conversationStart.first_question, saved.evaluationPrompt);
  assert.doesNotMatch(JSON.stringify(saved), /languageSupport|support_language/);
  assert.equal(interpolatePrompt(prompt, { language: "Hindi" }), "Speak Hindi.");
  assert.equal(legacy.evaluationPrompt, prompt);

  const actions = { languageSupport: { enabled: true }, availableActions: [] };
  const config = cleanLegacyBotConfig({
    system_prompt: prompt, conversation_start: legacy.conversationStart,
    multimodal_actions: actions,
  });
  assert.deepEqual(config.multimodal_actions, { availableActions: [] });
  assert.equal(config.system_prompt, saved.evaluationPrompt);
  assert.equal(actions.languageSupport.enabled, true);
});

test("hidden legacy guidance survives saves and only active dynamic instructions are editable", () => {
  const generation = {
    guidance: "legacy", rubricCoverage: "criteria", expectedAnswerCoverage: "answer",
    dynamicGenerationGuidance: "Existing instructions",
  };
  for (const required of [false, true]) {
    const original = { ...definition, generation, defaults: { fileSubmission: { required } } };
    const editor = toEditorDefinition(original);
    assert.deepEqual(Object.keys(editor.generation), ["dynamicGenerationGuidance"]);
    assert.deepEqual(fromEditorDefinition(editor, original).generation, generation);
    assert.deepEqual(buildValidatableFields(editor).filter(f => f.id.startsWith("generation.")).map(f => f.id),
      required ? ["generation.dynamicGenerationGuidance"] : []);
    const revised = applyTemplateEdits({ ...form, definition: original }, {
      generation: { dynamicGenerationGuidance: "Changed" },
    });
    assert.deepEqual(revised.definition.generation, {
      ...generation, dynamicGenerationGuidance: required ? "Changed" : "Existing instructions",
    });
  }
  assert.throws(() => decodeTemplateEdits({
    availableActions: null,
    textFields: [{ field: "generation.guidance", value: "Retired" }],
    previewRubric: null, feedbackFocusAreas: null,
  }));
});

test("a narrow edit preserves the preview, other prompts, and action wiring", () => {
  const original = { ...definition, previewExample: initialTrialExample };
  const result = applyTemplateEdits(
    { ...form, definition: original },
    { conversationStart: { first_question: "Welcome!" } },
  );
  assert.deepEqual(result.definition, {
    ...original,
    conversationStart: {
      ...original.conversationStart,
      first_question: "Welcome!",
    },
  });
});

test("a preview-only request on a legacy definition uses the existing example defaults", () => {
  const { definition: revised } = applyTemplateEdits(form, {
    previewExample: { title: "A greenhouse investigation" },
  });
  assert.deepEqual(revised, {
    ...definition,
    previewExample: {
      ...initialTrialExample,
      title: "A greenhouse investigation",
    },
  });
  assert.deepEqual(
    fromEditorDefinition(toEditorDefinition(revised), revised).previewExample,
    revised.previewExample,
  );
});

test("invalid generated variables and unbalanced conditionals cannot be applied", () => {
  assert.throws(
    () => applyTemplateEdits(form, { systemPrompt: "Ask {{invented}}" }),
    /recognized variable/,
  );
  assert.throws(
    () => applyTemplateEdits(form, { evaluationPrompt: "{{#if rubric}}Grade" }),
    /if/,
  );
});

test("generated field edits preserve unrelated draft content and reject duplicate or unsupported fields", () => {
  const changes = {
    availableActions: null,
    textFields: [
      {
        field: "previewExample.instructions",
        value: "Describe your evidence.",
      },
    ],
    previewRubric: null,
    feedbackFocusAreas: null,
  };
  const revised = applyTemplateEdits(form, decodeTemplateEdits(changes));
  assert.equal(
    revised.definition.previewExample?.instructions,
    "Describe your evidence.",
  );
  assert.deepEqual(
    revised.definition.previewExample?.rubric,
    initialTrialExample.rubric,
  );
  assert.throws(() =>
    decodeTemplateEdits({
      ...changes,
      textFields: [...changes.textFields, ...changes.textFields],
    }),
  );
  assert.equal(
    templateAuthoringResponse.safeParse({
      summary: "Changed",
      changes: {
        ...changes,
        textFields: [{ field: "ownerScope", value: "system" }],
      },
    }).success,
    false,
  );
});
