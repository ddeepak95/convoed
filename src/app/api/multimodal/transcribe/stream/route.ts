import { authorizeVoiceAttempt } from "@/lib/multimodal/authorizeVoiceAttempt";
import { voiceSocketResponse } from "@/lib/multimodal/voiceSocketServer";
import type { WebSocket } from "ws";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { getClassDbIdForAssignment } from "@/lib/assignments/assignmentClassCache";
import { loadConversationCatalog, resolveCatalogFunctionBinding } from "@/lib/ai/catalog/buildEffectiveRuntime";
import { isCatalogConfiguredForClass } from "@/lib/ai/catalog/resolveRuntime";
import { resolveMeteredSpeech, runWithAiContext } from "@/lib/ai/gateway";
import { getCatalogEntry } from "@/lib/konvo-voice/sessionCatalog";
import { isSttModelLocaleSupported } from "@/lib/konvo-voice/speechModelLocales";
import { attachRelay } from "@/lib/konvo-voice/speech/liveRelay";

export const runtime = "nodejs";
export const maxDuration = 300;
const maxPayload = 16384;

async function prepare() {
  const db = await createServerSupabaseClient();
  return (socket: WebSocket) => attachRelay(socket, async (start, input) => {
    const { submissionId, attemptId, sessionId, modelId } = start;
    const {assignmentId, user, session, attempt, question} = await authorizeVoiceAttempt(db, submissionId, attemptId, sessionId);
    const classDbId = await getClassDbIdForAssignment(db, assignmentId);
    if (classDbId === undefined) throw new Error("Unknown assignment.");
    const catalog = await loadConversationCatalog(classDbId);
    const binding = resolveCatalogFunctionBinding(catalog, "speech_to_text");
    const entry = getCatalogEntry(modelId);
    if (!entry || entry.sttDelivery !== "stream" || !binding || binding.modelId !== modelId ||
      binding.providerId !== entry.providerId || !isCatalogConfiguredForClass(catalog, binding) ||
      !isSttModelLocaleSupported(modelId, input.language)) throw new Error("Unavailable speech model.");
    const userId = user?.id ?? null;
    return runWithAiContext({ userId, classId: classDbId }, async () => {
      const client = await resolveMeteredSpeech({
        kind: "stt", catalogEntry: entry, assignmentId,
        context: { classDbId, assignmentId, submissionId, attemptId, sessionId, userId,
          questionId: session.question_id, questionOrder: question.question_order,
          attemptNumber: attempt.attempt_number, admittedAtSessionStart: true },
      });
      input.signal.throwIfAborted();
      const result = await client.stream({
        ...input, supportLanguage: input.supportLanguage && isSttModelLocaleSupported(modelId, input.supportLanguage)
          ? input.supportLanguage : undefined,
      });
      return { ...result, aiMetadata: { aiKeySource: client.modelMeta.keySource,
        aiProvider: client.modelMeta.provider, aiModelId: modelId } };
    });
  });
}

export function GET(request: Request) {
  return voiceSocketResponse(request, maxPayload, prepare);
}
export const POST = GET;
