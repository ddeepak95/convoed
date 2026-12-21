import type { TemplateDefinition } from "./activityTypes/templates";
import type { BotPromptConfig } from "@/types/assignment";

// Old templates can still be supplied by the database. Remove only the
// retired variable and its conditional blocks, leaving other variables intact.
export function cleanLegacyPrompt(text: string) {
  return text
    .replace(/\{\{#if\s+support_language\}\}[\s\S]*?\{\{\/if\}\}/g, "")
    .replaceAll("{{support_language}}", "");
}

function cleanGreetings(greetings: TemplateDefinition["conversationStart"]) {
  return {
    ...greetings,
    first_question: cleanLegacyPrompt(greetings.first_question),
    subsequent_questions: cleanLegacyPrompt(greetings.subsequent_questions),
  };
}

export function cleanLegacyDefinition(definition: TemplateDefinition): TemplateDefinition {
  const result = {
    ...definition,
    systemPrompt: cleanLegacyPrompt(definition.systemPrompt),
    conversationStart: cleanGreetings(definition.conversationStart),
    evaluationPrompt: cleanLegacyPrompt(definition.evaluationPrompt),
    evaluationSystemPersona: cleanLegacyPrompt(definition.evaluationSystemPersona),
    endConditionInstruction: cleanLegacyPrompt(definition.endConditionInstruction),
  };
  Reflect.deleteProperty(result, "languageSupportDirective");
  if (definition.defaults?.multimodal) {
    const multimodal = { ...definition.defaults.multimodal };
    Reflect.deleteProperty(multimodal, "languageSupportEnabled");
    result.defaults = { ...definition.defaults, multimodal };
  }
  if (definition.actionGuidance) {
    result.actionGuidance = Object.fromEntries(Object.entries(definition.actionGuidance)
      .map(([kind, text]) => [kind, cleanLegacyPrompt(text)]));
  }
  return result;
}

export function cleanLegacyBotConfig(config: BotPromptConfig): BotPromptConfig {
  const result = {
    ...config,
    system_prompt: cleanLegacyPrompt(config.system_prompt),
    conversation_start: cleanGreetings(config.conversation_start),
  };
  if (config.multimodal_actions) {
    result.multimodal_actions = { ...config.multimodal_actions };
    Reflect.deleteProperty(result.multimodal_actions, "languageSupport");
  }
  if (config.question_overrides) {
    result.question_overrides = Object.fromEntries(Object.entries(config.question_overrides)
      .map(([id, override]) => [id, {
        ...override,
        ...(override.system_prompt && { system_prompt: cleanLegacyPrompt(override.system_prompt) }),
        ...(override.conversation_start && { conversation_start: cleanLegacyPrompt(override.conversation_start) }),
      }]));
  }
  return result;
}
