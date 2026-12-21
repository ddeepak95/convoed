import type { createServerSupabaseClient } from "@/lib/supabase-server";

export async function authorizeVoiceAttempt(
  db: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  submissionId: string,
  attemptId: string,
  sessionId: string,
) {
  const [
    {
      data: { user },
    },
    { data: sub },
    { data: session },
    { data: attempt },
  ] = await Promise.all([
    db.auth.getUser(),
    db
      .from("submissions")
      .select("assignment_id,student_id,is_preview,integrity_access_revoked_at")
      .eq("submission_id", submissionId)
      .maybeSingle(),
    db
      .from("attempt_sessions")
      .select("question_id,attempt_number")
      .eq("id", sessionId)
      .eq("submission_id", submissionId)
      .eq("attempt_id", attemptId)
      .maybeSingle(),
    db
      .from("submission_attempts")
      .select(
        "conversation_mode,attempt_number,submission_questions!submission_attempts_submission_question_id_fkey!inner(question_id,question_order,submission_id)",
      )
      .eq("id", attemptId)
      .eq("submission_questions.submission_id", submissionId)
      .eq("stale", false)
      .is("completed_at", null)
      .is("graded_at", null)
      .is("score", null)
      .maybeSingle(),
  ]);
  const question = Array.isArray(attempt?.submission_questions)
    ? attempt.submission_questions[0]
    : attempt?.submission_questions;
  if (
    !sub ||
    !attempt ||
    !session ||
    !question ||
    session.question_id !== question.question_id ||
    session.attempt_number !== attempt.attempt_number ||
    sub.integrity_access_revoked_at ||
    (sub.student_id && sub.student_id !== user?.id)
  )
    throw new Error("Unavailable attempt.");
  const assignmentId = sub.assignment_id;
  const { data: assignment } = await db
    .from("effective_assignments")
    .select("is_public,created_by")
    .eq("assignment_id", assignmentId)
    .maybeSingle();
  if (
    !assignment ||
    (!sub.student_id &&
      !assignment.is_public &&
      !(sub.is_preview && user && user.id === assignment.created_by))
  )
    throw new Error("Unavailable activity.");
  return { assignmentId, user, session, attempt, question };
}
