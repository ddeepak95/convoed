import { upgradeWebSocket } from "@vercel/functions";
import { WebSocketServer, type WebSocket } from "ws";
import { once } from "node:events";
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
    const [{ data: { user } }, { data: sub }, { data: session }, { data: attempt }] = await Promise.all([
      db.auth.getUser(),
      db.from("submissions").select("assignment_id,student_id,is_preview,integrity_access_revoked_at")
        .eq("submission_id", submissionId).maybeSingle(),
      db.from("attempt_sessions").select("question_id,attempt_number")
        .eq("id", sessionId).eq("submission_id", submissionId).eq("attempt_id", attemptId).maybeSingle(),
      db.from("submission_attempts").select("attempt_number,submission_questions!submission_attempts_submission_question_id_fkey!inner(question_id,question_order,submission_id)")
        .eq("id", attemptId).eq("submission_questions.submission_id", submissionId)
        .eq("stale", false).is("completed_at", null).is("graded_at", null).is("score", null).maybeSingle(),
    ]);
    const question = Array.isArray(attempt?.submission_questions) ? attempt.submission_questions[0] : attempt?.submission_questions;
    if (!sub || !attempt || !session || !question || session.question_id !== question.question_id ||
      session.attempt_number !== attempt.attempt_number || sub.integrity_access_revoked_at ||
      (sub.student_id && sub.student_id !== user?.id)) throw new Error("Unavailable attempt.");
    const assignmentId = sub.assignment_id;
    const { data: assignment } = await db.from("effective_assignments").select("is_public,created_by")
      .eq("assignment_id", assignmentId).maybeSingle();
    if (!assignment || (!sub.student_id && !assignment.is_public &&
      !(sub.is_preview && user && user.id === assignment.created_by))) throw new Error("Unavailable activity.");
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

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || !URL.canParse(origin)) return false;
  const url = new URL(origin);
  return url.host === request.headers.get("host") &&
    (url.protocol === "https:" || (process.env.NODE_ENV === "development" && url.protocol === "http:"));
}

export async function GET(request: Request) {
  if (!sameOrigin(request) || request.headers.get("upgrade")?.toLowerCase() !== "websocket")
    return new Response(null, { status: 403 });
  return upgradeWebSocket(await prepare(), { maxPayload });
}

// next dev does not expose HTTP upgrades. Bind a single-use, short-lived loopback
// listener to the current request's authenticated client, using the same handler.
export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development" || !sameOrigin(request)) return new Response(null, { status: 404 });
  const attach = await prepare();
  const path = "/" + crypto.randomUUID();
  const server = new WebSocketServer({ host: "127.0.0.1", port: 0, path, maxPayload,
    verifyClient: (info: { origin: string }) => info.origin === request.headers.get("origin") });
  const timer = setTimeout(() => server.close(), 15000);
  server.once("connection", socket => {
    clearTimeout(timer);
    server.close();
    attach(socket);
  });
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Local socket unavailable.");
  return Response.json({ url: "ws://127.0.0.1:" + address.port + path });
}
