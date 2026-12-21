import assert from "node:assert/strict";
import test from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { ActivityContent, ActivityConfig } from "../src/components/Teacher/Assignments/ActivityDetails";
import { registryToDefinition } from "../src/lib/activityTypes/templates";
import { buildDefaultDynamicGenerationPrompt } from "../src/lib/promptTemplates";
import type { Assignment } from "../src/types/assignment";

const question = {
  id: "one", order: 0, supporting_content: "", prompt: "Explain <water>", total_points: 2,
  rubric: [{ item: "Names both elements", points: 2 }], expected_answer: "H2O",
};
const saved: Assignment = {
  id: "row", class_id: "class", assignment_id: "activity", title: "Example",
  created_at: "", created_by: "", updated_at: "", preferred_language: "en",
  questions: [question], total_points: 2, status: "active", is_public: false,
};

function staticMarkup(html: string) {
  assert.doesNotMatch(html, /<(input|select|textarea|form)\b|role="(switch|checkbox|combobox)"|contenteditable/i);
  for (const button of html.match(/<button\b[^>]*>/g) ?? []) assert.match(button, /aria-expanded=/);
  return html.replace(/\s+/g, " ");
}

function content(values: Partial<Assignment>, showLanguage = true) {
  return staticMarkup(render(h(ActivityContent, { assignment: { ...saved, ...values }, showLanguage })));
}

function config(values: Partial<Assignment>) {
  return staticMarkup(render(h(ActivityConfig, { assignment: { ...saved, ...values } })));
}

test("legacy content renders Markdown, escaped question text, rubric and answer inline", () => {
  const html = content({ student_instructions: "**Read carefully**", shared_context: "Inactive context" });
  assert.match(html, /<strong>Read carefully<\/strong>.*Learning.*Voice.*Primary language.*English/);
  assert.match(html, /Question 1.*Explain &lt;water&gt;.*Names both elements.*2 pts.*H2O/);
  assert.match(html, /Question 1<\/span><span[^>]*>2 points<\/span><\/h2>/);
  assert.doesNotMatch(html, />Points<\/dt>/);
  assert.doesNotMatch(html, /Inactive context|Multimodal settings|Allowed file types|aria-expanded/);
  assert.match(content({ questions: [] }), /No questions yet/);
});

test("live interaction uses effective settings, template labels and class language visibility", () => {
  const snapshot = registryToDefinition("speaking_practice");
  snapshot.labels.question = "Custom scenario";
  const assignment: Assignment = {
    ...saved, activity_definition_snapshot: snapshot, assessment_mode: "multimodal",
    bot_prompt_config: {
      system_prompt: "Private prompt", conversation_start: snapshot.conversationStart,
      multimodal_interaction: { realtimeConversation: true, realtimeTextEnabled: false, output: { speechMode: "none" } },
    },
  };
  const html = staticMarkup(render(h(ActivityContent, {
    assignment, showLanguage: false, template: { name: "My template", description: "Role play" },
  })));
  assert.match(html, /My template.*Role play.*aria-expanded="false".*Interaction type.*Multimodal.*Custom scenario 1/);
  assert.doesNotMatch(html, /Student input|Tutor speech/);
  assert.doesNotMatch(html, /Private prompt|Primary language|Lock language|>Text</);
});

test("file generation shows active guidelines and hides inactive fixed content", () => {
  const snapshot = registryToDefinition("learning");
  snapshot.generation = { dynamicGenerationGuidance: "Ask about the report" };
  const values = {
    questions: [{ ...question, dynamic_prompt: true, question_focus: "Find a trend", dynamic_rubric: true }],
    activity_definition_snapshot: snapshot, dynamic_generation_prompt: buildDefaultDynamicGenerationPrompt(),
    file_submission_config: { required: true, allow_multiple: true, instructions: "Attach a report" },
  };
  const html = content(values);
  assert.match(html, /Allowed file types.*\.pdf.*Attach a report.*Ask about the report.*Find a trend.*Dynamic rubric/);
  assert.doesNotMatch(html, /H2O|Names both elements|Explain/);
  const fixed = content({ ...values, file_submission_config: null });
  assert.match(fixed, /Names both elements.*H2O/);
  assert.doesNotMatch(fixed, /Find a trend|Dynamic rubric/);
});

test("Config suppresses dependent settings for ungraded private practice", () => {
  const html = config({
    assessment_mode: "multimodal", conversation_feedback_enabled: false, feedback_requires_approval: true,
    experience_rating_required: true, show_rubric: false, use_star_display: true,
  });
  assert.match(html, /Maximum attempts.*Generate feedback and scores.*Disabled.*Activity Integrity.*Display Settings.*Public Access/);
  assert.doesNotMatch(html, /Release timing|teacher review|Require rating|Star scale|Show point values|Maximum tab leaves|Responder information/);
});

test("Config displays enabled dependencies, draft notice and public responder options", () => {
  const html = config({
    feedback_requires_approval: true, batch_grade_release: true, experience_rating_enabled: true,
    tab_switch_policy: "block_after_threshold", use_star_display: true, star_scale: 10,
    is_public: true, status: "draft",
    responder_fields_config: [{ field: "group", label: "Team", type: "select", required: true, options: ["A", "B"] }],
  });
  assert.match(html, /Release all scores together.*Require rating.*Maximum tab leaves allowed.*Star scale.*10/);
  assert.match(html, /Publish this activity.*Responder information.*Team.*Required.*>A<.*>B</);
  assert.match(config({ is_public: true }), /Your Name/);
});
