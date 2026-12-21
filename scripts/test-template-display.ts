import assert from "node:assert/strict";
import test from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { DisplayBlock, DisplayBoolean, DisplayField, DisplayList, DisplayText } from "../src/components/ui/display";
import { TemplateConfiguration } from "../src/components/Teacher/Templates/TemplateConfiguration";
import { toEditorDefinition } from "../src/components/Teacher/Templates/adapters";
import { effectiveInteractionModes } from "../src/components/Teacher/Assignments/interactionModes";
import { registryToDefinition } from "../src/lib/activityTypes/templates";
import { listImplementedActions } from "../src/lib/multimodal/actions/registry";

function legacyDefinition() {
  return toEditorDefinition({ ...registryToDefinition("learning"), defaults: {} });
}

test("static values distinguish empty data, zero and false", () => {
  assert.match(render(h(DisplayText, { value: 0 })), />0</);
  assert.match(render(h(DisplayText, { value: "  " })), />Not set</);
  assert.match(render(h(DisplayBoolean, { value: false })), />Disabled</);
  assert.match(render(h(DisplayBoolean, { value: true, trueLabel: "Yes" })), />Yes</);
  assert.match(render(h(DisplayBoolean, { value: null })), />Not set</);
  assert.match(render(h(DisplayList, { items: [] })), />None</);
  const html = render(h(DisplayField, {
    label: "Input", children: h(DisplayList, { items: ["Voice", "Text"] }),
  }));
  assert.match(html, /<dt[^>]*>Input<\/dt><dd.*>Voice<.*>Text</);
});

test("prompt text preserves whitespace and variables and escapes markup", () => {
  const text = "First line\n  {{question}} <script> & " + "a".repeat(5000);
  const html = render(h(DisplayBlock, { value: text }));
  assert.ok(html.includes(text.replace("<script> &", "&lt;script&gt; &amp;")));
  assert.doesNotMatch(html, /<script>|<textarea/);
});

test("non-realtime modes are preserved and realtime forces automatic speech and voice", () => {
  assert.deepEqual(effectiveInteractionModes(false, true, ["text"], "on_demand"), {
    inputModes: ["text"], speechMode: "on_demand",
  });
  for (const text of [true, false]) {
    assert.deepEqual(effectiveInteractionModes(true, text, ["text"], "none"), {
      inputModes: text ? ["text", "audio"] : ["audio"], speechMode: "automatic",
    });
  }
});

test("legacy and realtime templates show effective settings without editing controls", () => {
  const definition = legacyDefinition();
  const body = () => render(h(TemplateConfiguration, { definition }));
  const legacy = body();
  assert.match(legacy, /Multimodal settings[\s\S]*>Voice<[\s\S]*Auto-play voice/);
  assert.doesNotMatch(legacy, /<(input|textarea|select|form)\b|role="(switch|checkbox|combobox|radio)"|contenteditable/i);
  assert.match(legacy, /aria-expanded="false"[^>]*>Advanced labels/);
  const config = definition.defaults.multimodal.interactionConfig;
  config.realtimeConversation = true;
  config.output.speechMode = "none";
  delete config.realtimeTextEnabled;
  assert.match(body(), /Learner input[\s\S]*>Text<[\s\S]*>Voice<[\s\S]*Auto-play voice/);
  config.realtimeTextEnabled = false;
  assert.doesNotMatch(body(), /<li[^>]*>Text<\/li>/);
  definition.defaults.interactionType = "static_text";
  assert.doesNotMatch(body(), /Multimodal settings/);
});

test("multimodal details follow the interaction type and prompts have bounded, monospaced text", () => {
  const definition = legacyDefinition();
  definition.systemPrompt = "Read this line.\n".repeat(50);
  const html = render(h(TemplateConfiguration, { definition }));
  assert.match(html, /Interaction type[\s\S]*Multimodal settings[\s\S]*Tutor speech[\s\S]*File submission required/);
  assert.match(html, /<dl[^>]*flex-wrap[^>]*><dt[^>]*>Interaction type/);
  assert.match(html, /Conversation system prompt[\s\S]*?max-h-64 overflow-y-auto[\s\S]*?font-mono/);
  assert.ok(html.includes(definition.systemPrompt));
});

test("language support shows its saved directive or default only when enabled", () => {
  const definition = legacyDefinition();
  const body = () => render(h(TemplateConfiguration, { definition }));
  definition.languageSupportDirective = "Keep the learner in character";
  const disabled = body();
  assert.match(disabled, />Language support<\/dt>[\s\S]*?>Disabled</);
  assert.doesNotMatch(disabled, /Language support directive|Keep the learner in character|Uses system default/);
  definition.defaults.multimodal.languageSupportEnabled = true;
  assert.match(body(), /Language support directive[\s\S]*Keep the learner in character/);
  definition.languageSupportDirective = "";
  assert.match(body(), /Language support directive[\s\S]*Uses system default\./);
});

test("dynamic question guidance follows required file submission and survives toggles", () => {
  const definition = legacyDefinition();
  definition.generation.dynamicGenerationGuidance = "Use uploaded source code";
  const body = () => render(h(TemplateConfiguration, { definition }));
  assert.doesNotMatch(body(), /Dynamic question generation|Use uploaded source code/);
  definition.defaults.fileSubmission.required = true;
  assert.match(body(), /Dynamic question generation[\s\S]*Question generation instructions[\s\S]*Use uploaded source code/);
  assert.doesNotMatch(body(), /Auto-generation|Rubric coverage|Expected-answer coverage|Magic Create instructions/);
  definition.defaults.fileSubmission.required = false;
  assert.doesNotMatch(body(), /Dynamic question generation|Use uploaded source code/);
  assert.equal(definition.generation.dynamicGenerationGuidance, "Use uploaded source code");
});

test("viewer hides inactive guidance and preserves feedback order", () => {
  const definition = legacyDefinition();
  const [first, second] = listImplementedActions();
  definition.defaults.multimodal.availableActions = [first.kind];
  definition.actionGuidance[first.kind] = "Active guidance";
  definition.actionGuidance[second.kind] = "Saved inactive guidance";
  definition.defaultFeedbackFocusAreas = [
    { title: "First criterion", description: "Explain this" },
    { title: "Second criterion", description: "Evaluate this" },
  ];
  const html = render(h(TemplateConfiguration, { definition }));
  assert.match(html, /Active guidance/);
  assert.doesNotMatch(html, /Saved inactive guidance/);
  definition.defaults.multimodal.availableActions.push(second.kind);
  assert.match(render(h(TemplateConfiguration, { definition })), /Saved inactive guidance/);
  assert.match(html, /First criterion[\s\S]*Explain this[\s\S]*Second criterion[\s\S]*Evaluate this/);
  definition.defaultFeedbackFocusAreas = [];
  assert.match(render(h(TemplateConfiguration, { definition })), /No feedback criteria/);
});

test("practice templates show status and hide inactive grading settings", () => {
  const definition = legacyDefinition();
  const body = () => render(h(TemplateConfiguration, { definition }));
  assert.match(body(), /Generate feedback and scores[\s\S]*>Enabled</);
  definition.defaults.multimodal.feedbackEnabled = false;
  const practice = body();
  assert.match(practice, /Generate feedback and scores[\s\S]*>Disabled</);
  assert.doesNotMatch(practice, /Feedback focus|Evaluation prompt|Evaluator persona|Star rating display/);
  definition.defaults.interactionType = "voice";
  assert.doesNotMatch(body(), /Generate feedback and scores/);
  assert.match(body(), /Feedback focus/);
});
