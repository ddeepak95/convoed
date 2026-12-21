// Paths are hints. Callers can add any test by its scripts/test-<name>.ts suffix.
const rules = [
  [/^scripts\/(select-checks|checks|check-docs)\.mjs$/, "check-selection"],
  [/chatbot|UserInputPanel/i, "chatbots"],
  [/chatbot.*image|imageMatching/i, "chatbot-images"],
  [/lib\/chatbots\/public|api\/chatbots/i, "chatbot-public-api"],
  [/chatbot.*(turn|concurr)|api\/chatbots.*conversation/i, "chatbot-concurrency"],
  [/class-?document|assignment-documents/i, "class-document-conversion"],
  [/completion|unlock|submitAndComplete/i, "content-completion"],
  [/content.?type|settings\/(resolve|registry)/i, "content-type-settings"],
  [/activity.?author/i, "activity-authoring"],
  [/template/i, "template-authoring"],
  [/feedback|evaluat|grading|multimodal\/completion/i, "conversation-feedback", "realtime-evaluation-prompt"],
  [/feedbackSpeech|feedback.?audio|feedbackPcm|feedbackPlayback|feedbackTrack|readFinishResponse/i, "feedback-audio"],
  [/liveEvaluation|live.?feedback|geminiLive/i, "live-feedback"],
  [/directConversation|realtimeRecovery|realtimeAudio|RealtimeConversation|multimodal\/realtime/i, "realtime-reconnect"],
  [/geminiLive|conversationMode|realtime|turnSocketServer|useStreamingSpeechPlayback|prepareVoiceTurn|voiceSocket|speechTiming|authorizeVoiceAttempt|multimodal\/turn/i, "gemini-live"],
  [/gemini.?tts|bufferTurnSpeech|providers\/google/i, "gemini-tts"],
  [/liveStt|liveRecording|liveRelay|liveTypes|stt-capture|multimodal\/transcribe|useAudioRecorder|MultimodalInputArea/i, "live-stt"],
  [/ContentBox/i, "speech-recovery"],
  [/elevenlabs/i, "elevenlabs"],
  [/setup-local|local-setup|recordingStorage/i, "local-setup"],
  [/lib\/ai\/|api\/ai\/|metering|catalog|gateway/i, "ai"],
  [/ai\/(catalog|credentials)/i, "ai-provider-inheritance"],
  [/ai\/logging/i, "ai-local-logging"],
  [/locale|supportedLanguages/i, "locales"],
  [/^supabase\/|classTeacherAccess|classTeachingAccess|classViewerRole|authorization/i, "db"],
];

export function selectChecks(files, available, merge, extra = []) {
  const all = new Set(["docs", "code", "locales", "ai", "db", ...available]);
  for (const name of extra) {
    if (!all.has(name)) throw new Error("Unknown check: " + name + ". Choose from " + [...all].join(", "));
  }
  if (merge) return all;
  const selected = new Set(extra);
  for (const file of files) {
    if (/\.md$/i.test(file) || file.startsWith("dev-docs/")) {
      selected.add("docs");
      continue;
    }
    if (/\.[cm]?[jt]sx?$|(^|\/)(package(-lock)?|tsconfig)\.json$/.test(file)) selected.add("code");
    const test = /^scripts\/test-(.*)\.(?:ts|mjs)$/.exec(file)?.[1];
    if (test && available.includes(test)) {
      selected.add(test);
      continue;
    }
    for (const [pattern, ...names] of rules) {
      if (pattern.test(file)) for (const name of names) selected.add(name);
    }
  }
  return selected;
}
