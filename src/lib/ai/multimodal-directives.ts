/**
 * System-prompt directive units for a multimodal turn.
 *
 * Each turn-schema field (see chat-stream-object.ts) has a matching directive
 * here. Static ones are module constants; conditional ones are pure builders.
 * `buildMultimodalDirectives` composes them. The base system prompt conducts the
 * conversation in the primary language; these are appended on top.
 *
 * Kept separate from chat-stream-object.ts so the "what the prompt says" layer
 * is independent of the "how the turn streams" (schema + streamObject) layer.
 */

import {
  filterImplemented,
  getActionDefinition,
} from "@/lib/multimodal/actions/registry";
import type { ActionKind } from "@/lib/multimodal/actions/types";
import type { TranscriptResolutionMode } from "@/lib/multimodal/turnConfig";
import { resolveActivityDefinitionForRuntime } from "@/lib/activityTypes/templateResolver";
import type { ActivityTypeKind } from "@/lib/activityTypes/types";
import { SAFETY_DIRECTIVE } from "./safetyDirective";

/** Re-exported for backward compatibility with existing importers (e.g. the Platform Templates preview). */
export { SAFETY_DIRECTIVE };

/**
 * Shared by every TTS-bound text generator: write the conversation language in
 * its own native script, never romanized — even when the line is code-mixed
 * with borrowed words from another language (which keep their own script). This
 * keeps the text the TTS engine reads in the script its voice expects.
 *
 * Example (Tamil conversation): எனக்கு ஒரு ice cream வேண்டும். — the Tamil stays
 * in Tamil script (not "enakku oru ... vேண்டும்"), while the borrowed English
 * "ice cream" stays in Latin script rather than being transliterated.
 */
export const SPEECH_SCRIPT_DIRECTIVE =
  "Write each language you speak in its own native script — never romanized, " +
  "even when code-mixed with borrowed words (e.g. Tamil: எனக்கு ஒரு ice cream " +
  "வேண்டும்).";

/** Always-on: how to format the spoken `speech` field. */
export const SPEECH_FORMAT_DIRECTIVE =
  "Respond with a JSON object. `speech` is converted to audio: natural, " +
  "conversational sentences, no markdown/code/special characters. " +
  SPEECH_SCRIPT_DIRECTIVE +
  " Keep it concise — a few words at a time, favoring back-and-forth over " +
  "monologue.";

/**
 * When + how to end the conversation via the boolean `endConversation` field.
 * The base rule always applies; an activity type's own `endConditionInstruction`
 * (if set) layers on top under a single "When to end:" heading.
 */
export function buildEndConversationDirective(input: {
  /** Activity-type-level guidance on when to end (`endConditionInstruction`). */
  endConditionInstruction?: string;
}): string {
  const base =
    "To end the conversation, set `endConversation` to true (false otherwise). When you " +
    "set it to true, make your `speech` a warm closing message.";
  const guidance = input.endConditionInstruction?.trim();
  return guidance ? `**\n${base} Condition for ending the conversation: ${guidance}` : base;
}

/**
 * Per-action instructions: each enabled+implemented action's own *mechanics*
 * (schema fields, always-on for any type — `buildDirective()`) immediately
 * followed by that action's own *guidance* — hand-written pedagogy authored
 * per (activity type, action) on the type itself
 * (`ActivityTypeDefinition.actionGuidance`), e.g. "use MCQ sparingly" for one
 * type vs. "hint on wrong answers" for another, auto-prefixed with the
 * action's own live display label so authored text never needs to name the
 * action itself. Kept paired per action (rather than all actions' mechanics
 * in one block and all actions' guidance in a separate block elsewhere in the
 * prompt) so the model reads "how to use X" and "when to use X" together.
 */
function buildActionsAndGuidanceDirective(
  enabledKinds: ActionKind[],
  actionGuidance: Partial<Record<ActionKind, string>> | undefined,
): string {
  const enabled = filterImplemented(enabledKinds);
  if (enabled.length === 0) {
    return "Always set `action` to null.";
  }
  return enabled
    .map((k) => {
      const def = getActionDefinition(k);
      const guidanceText = actionGuidance?.[k];
      return [def.buildDirective(), guidanceText ? `${"Additional guidance"}: ${guidanceText}` : ""]
        .filter(Boolean)
        .join(" ");
    })
    .filter(Boolean)
    .join("\n--\n");
}

/**
 * Directives appended to the system prompt: speech format, safety, actions
 * and ending. Composes the directive units above.
 */
export function buildMultimodalDirectives(input: {
  nativeAudio?: boolean;
  endInstruction?: string;
  availableActions: ActionKind[];
  primaryLanguageLabel?: string;
  /** Activity type — may contribute an extra directive (e.g. speaking practice). */
  activityType?: ActivityTypeKind;
  /**
   * The assignment's own resolved template definition (labels, generation
   * copy, directive fields). Preferred over the kind-registry when present
   * and valid; falls back to the registry default for legacy/missing/
   * malformed snapshots. See `resolveActivityDefinitionForRuntime`.
   */
  activityDefinitionSnapshot?: unknown | null;
  /** Present when the model must resolve a canonical `userTranscript` this turn. */
  transcriptResolution?: TranscriptResolutionMode;
}): string {
  const resolvedDefinition = input.activityType
    ? resolveActivityDefinitionForRuntime(input.activityType, input.activityDefinitionSnapshot)
    : undefined;

  if (input.nativeAudio) {
    const actionGuidance = filterImplemented(input.availableActions).map(kind =>
      `Use the ${kind} tool to show a card. ${resolvedDefinition?.actionGuidance?.[kind] ?? ""}`
    );
    return [
      "",
      `Speak directly to the learner in ${input.primaryLanguageLabel ?? "the conversation language"}. Keep replies concise and conversational.`,
      SAFETY_DIRECTIVE,
      ...actionGuidance,
      "When the activity is complete, speak a warm closing message and call end_conversation.",
      resolvedDefinition?.endConditionInstruction,
      input.endInstruction,
    ].filter(line => line != null).join("\n");
  }

  const lines: string[] = [
    "",
    "[Multimodal turn instructions]",
    SPEECH_FORMAT_DIRECTIVE, "**",
    SAFETY_DIRECTIVE, "**",
    "You can use the following actions to make the conversation more engaging:\n----",
    buildActionsAndGuidanceDirective(
      input.availableActions,
      resolvedDefinition?.actionGuidance,
    ),
    "**",
  ];

  if (input.transcriptResolution?.kind === "direct_audio") {
    lines.push(
      `DIRECT AUDIO INPUT: The learner's utterance is attached as raw audio — no speech-to-text ` +
        `ran on it. Transcribe exactly what you hear into \`userTranscript\`, in the language the ` +
        `learner actually spoke, before writing your \`speech\` reply. If the audio is silent or ` +
        `unintelligible, set \`userTranscript\` to an empty string.`,
    );
  }

  // End-conversation instructions go last — they're the final decision the
  // model makes each turn, so keeping them closest to the actual output
  // fields (right before the schema takes over) keeps them top-of-mind.
  lines.push(
    buildEndConversationDirective({
      endConditionInstruction: resolvedDefinition?.endConditionInstruction,
    }),
  );

  return lines.join("\n");
}
