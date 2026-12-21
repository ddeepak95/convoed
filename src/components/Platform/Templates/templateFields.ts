export const dynamicQuestionField = {
  label: "Question generation instructions",
  hint: "Guide how the AI creates questions from each learner?s uploaded files when dynamic questions are enabled.",
};

export const PRIMARY_LABEL_FIELDS: {
  key: "question" | "rubric" | "expectedAnswer";
  label: string;
}[] = [
  { key: "question", label: "Prompt field label" },
  { key: "rubric", label: "Rubric label" },
  { key: "expectedAnswer", label: "Expected-answer label" },
];

export type AdvancedLabelKey =
  | "questionPlaceholder"
  | "rubricItemPlaceholder"
  | "rubricItemNoun"
  | "expectedAnswerPlaceholder"
  | "expectedAnswerHelp"
  | "questionNoun";

export const ADVANCED_LABEL_FIELDS: { key: AdvancedLabelKey; label: string }[] = [
  { key: "questionPlaceholder", label: "Prompt placeholder" },
  { key: "rubricItemPlaceholder", label: "Rubric item placeholder" },
  { key: "rubricItemNoun", label: "Rubric item noun" },
  { key: "expectedAnswerPlaceholder", label: "Expected-answer placeholder" },
  { key: "expectedAnswerHelp", label: "Expected-answer help text" },
  {
    key: "questionNoun",
    label: 'Concept noun (validation copy) — e.g. "question", "scenario"',
  },
];
