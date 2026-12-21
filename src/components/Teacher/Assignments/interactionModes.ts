export function fileUploadLabel(conversation: boolean) {
  return conversation
    ? "Use students' uploaded files in the conversation"
    : "Use students' uploaded files in the activity";
}

export const fileUploadRequirement = "Students must upload at least one file before answering questions.";

export type InputMode = "text" | "audio";
export type SpeechMode = "automatic" | "on_demand" | "none";

export const SPEECH_MODE_OPTIONS: { value: SpeechMode; label: string; hint: string }[] =
  [
    {
      value: "automatic",
      label: "Auto-play voice",
      hint: "The tutor speaks every reply aloud automatically (with a waveform).",
    },
    {
      value: "on_demand",
      label: "Text with tap-to-hear",
      hint: "Replies show as text; the learner taps a button to hear any reply.",
    },
    {
      value: "none",
      label: "Text only",
      hint: "The tutor never speaks; replies are shown as text only.",
    },
  ];

export function effectiveInteractionModes(
  realtimeConversation: boolean,
  realtimeTextEnabled: boolean,
  inputModes: InputMode[],
  speechMode: SpeechMode,
): { inputModes: InputMode[]; speechMode: SpeechMode } {
  if (!realtimeConversation) return { inputModes, speechMode };
  return {
    inputModes: realtimeTextEnabled ? ["text", "audio"] : ["audio"],
    speechMode: "automatic",
  };
}
