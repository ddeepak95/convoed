"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useTrackedRouter } from "@/hooks/useTrackedRouter";
import PageLayout from "@/components/PageLayout";
import BackButton from "@/components/ui/back-button";
import AssignmentForm from "@/components/Teacher/Assignments/AssignmentForm";
import { useAuth } from "@/contexts/AuthContext";
import { updateAssignment } from "@/lib/queries/assignments";
import { updateContentItemStatusByRef } from "@/lib/queries/contentItems";
import type { AssignmentFormSubmitData } from "@/components/Teacher/Assignments/AssignmentForm";
import type { Assignment } from "@/types/assignment";
import { parseFeedbackFocusAreas } from "@/lib/feedbackFocus";
import { useSWRConfig } from "swr";
import { InlineReads } from "@/providers/InlineReads";
import { useClassData } from "@/hooks/swr/useClasses";
import ActivityEditorLoading from "@/components/Teacher/Assignments/ActivityEditorLoading";
import { useAssignmentByIdForTeacher } from "@/hooks/swr/useAssignments";
import { useAssignmentDocumentIds } from "@/hooks/swr/useClassDocuments";
import { saveAssignmentDocuments } from "@/lib/classDocuments/attachments";
import { DOCUMENT_GUIDED_TEMPLATE_ID } from "@/lib/activityTypes/templates";

export default function EditAssignmentPage() {
  const { classId, assignmentId } = useParams<{ classId: string; assignmentId: string }>();
  return (
    <InlineReads>
      <EditActivity key={classId + "/" + assignmentId} classId={classId} assignmentId={assignmentId} />
    </InlineReads>
  );
}

function EditActivity({ classId, assignmentId }: { classId: string; assignmentId: string }) {
  const router = useTrackedRouter();
  const { user } = useAuth();
  const { mutate } = useSWRConfig();
  const classQuery = useClassData(classId);
  const assignment = useAssignmentByIdForTeacher(assignmentId);
  const attachments = useAssignmentDocumentIds(assignment.data?.id ?? null);
  // Keep a single consistent baseline for edits, including the selected documents.
  const [initial, setInitial] = useState<{ activity: Assignment; documentIds: string[] } | null>(null);
  if (!initial) {
    if (assignment.isValidating || classQuery.isValidating || attachments.isValidating) {
      return <ActivityEditorLoading />;
    }
    if (!assignment.data || assignment.error || !classQuery.data || classQuery.error ||
        classQuery.data.id !== assignment.data.class_id) {
      return <PageLayout><p role="alert">Could not load this activity for this class.</p></PageLayout>;
    }
    if (!attachments.data || attachments.error) {
      return (
        <PageLayout>
          <p role="alert">Could not load activity documents.</p>
          <button className="underline" onClick={() => void attachments.mutate()}>Retry</button>
        </PageLayout>
      );
    }
    setInitial({ activity: assignment.data, documentIds: attachments.data.documentIds });
    return <ActivityEditorLoading />;
  }
  const { activity: assignmentData, documentIds } = initial;
  const assignmentDbId = assignmentData.id;
  const assignmentClassId = assignmentData.class_id;

  async function updateEditorCache(updated: Assignment, ids: string[]) {
    await Promise.all([
      mutate(["assignmentByIdTeacher", assignmentId], updated, { revalidate: false }),
      mutate("/api/assignment-documents?assignmentId=" + updated.id, { documentIds: ids }, { revalidate: false }),
    ]);
  }

  const handleSubmit = async (data: AssignmentFormSubmitData) => {
    if (!user) {
      throw new Error("You must be logged in to update an assignment");
    }

    if (!assignmentDbId) {
      throw new Error("Assignment not found");
    }

    const newStatus = data.isDraft ? "draft" : "active";
    const publishAfterAttachments = newStatus === "active" && data.activityTemplateId === DOCUMENT_GUIDED_TEMPLATE_ID;
    if (publishAfterAttachments && !data.documentIds.length) throw new Error("Attach a ready class document before publishing.");

    const updated = await updateAssignment(assignmentDbId, {
      ...buildAssignmentFields(data),
      status: publishAfterAttachments ? "draft" : newStatus,
    });
    await saveAssignmentDocuments(updated.id, data.documentIds);
    const saved = publishAfterAttachments
      ? await updateAssignment(updated.id, { ...buildAssignmentFields(data), status: "active" })
      : updated;
    await updateEditorCache(saved, data.documentIds);

    // Sync content_item status
    if (assignmentClassId) {
      await updateContentItemStatusByRef({
        class_id: assignmentClassId,
        type: "formative_assignment",
        ref_id: assignmentDbId,
        status: newStatus,
      });
    }
  };

  // Shared field mapping for update / preview saves (status handled by caller).
  const buildAssignmentFields = (data: AssignmentFormSubmitData) => ({
    title: data.title,
    questions: data.questions,
    total_points: data.totalPoints,
    preferred_language: data.preferredLanguage,
    lock_language: data.lockLanguage,
    is_public: data.isPublic,
    activity_type: data.activityType,
    activity_template_id: data.activityTemplateId ?? null,
    activity_definition_snapshot: data.activityDefinitionSnapshot ?? null,
    assessment_mode: data.assessmentMode,
    responder_fields_config: data.responderFieldsConfig,
    max_attempts: data.maxAttempts ?? 1,
    bot_prompt_config: data.botPromptConfig,
    student_instructions: data.studentInstructions,
    show_rubric: data.showRubric ?? true,
    show_rubric_points: data.showRubricPoints ?? true,
    use_star_display: data.useStarDisplay ?? false,
    star_scale: data.starScale ?? 5,
    require_all_attempts: data.requireAllAttempts ?? false,
    shared_context_enabled: data.sharedContextEnabled ?? false,
    shared_context: data.sharedContext,
    evaluation_prompt: data.evaluationPrompt,
    authoring_turns_input: data.authoringTurns,
    feedback_focus: data.feedbackFocus ?? null,
    experience_rating_enabled: data.experienceRatingEnabled ?? false,
    experience_rating_required: data.experienceRatingRequired ?? false,
    conversation_feedback_enabled: data.conversationFeedbackEnabled ?? true,
    feedback_requires_approval: data.feedbackRequiresApproval ?? false,
    batch_grade_release: data.batchGradeRelease ?? false,
    allow_copy_paste: data.allowCopyPaste ?? false,
    tab_switch_policy: data.tabSwitchPolicy ?? "warn",
    tab_switch_max_leaves:
      data.tabSwitchPolicy === "block_after_threshold"
        ? data.tabSwitchMaxLeaves ?? null
        : null,
    file_submission_config: data.fileSubmissionConfig ?? null,
    dynamic_questions_enabled: data.dynamicQuestionsEnabled ?? false,
    dynamic_question_focuses: null,
    dynamic_generation_prompt: data.dynamicGenerationPrompt ?? null,
  });

  // Save-and-preview: update the activity in place, preserving its current status
  // (omit status from the patch). Never navigates.
  const handleSaveForPreview = async (
    data: AssignmentFormSubmitData
  ): Promise<Assignment> => {
    if (!user) {
      throw new Error("You must be logged in to update an assignment");
    }
    if (!assignmentDbId) {
      throw new Error("Assignment not found");
    }
    const updated = await updateAssignment(assignmentDbId, buildAssignmentFields(data));
    await saveAssignmentDocuments(updated.id, data.documentIds);
    await updateEditorCache(updated, data.documentIds);
    return updated;
  };

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-4">
          <BackButton />
        </div>
        <AssignmentForm
          mode="edit"
          classId={classId}
          classDbId={assignmentClassId}
          assignmentId={assignmentId}
          authoringAssignmentId={assignmentDbId}
          initialTitle={assignmentData.title}
          initialQuestions={assignmentData.questions}
          initialLanguage={assignmentData.preferred_language}
          initialLockLanguage={assignmentData.lock_language ?? false}
          initialIsPublic={assignmentData.is_public}
          initialActivityType={assignmentData.activity_type ?? "learning"}
          initialActivityTemplateId={assignmentData.activity_template_id ?? null}
          initialActivityDefinition={assignmentData.activity_definition_snapshot ?? null}
          initialAssessmentMode={assignmentData.assessment_mode ?? "voice"}
          initialResponderFieldsConfig={assignmentData.responder_fields_config}
          initialMaxAttempts={assignmentData.max_attempts ?? 1}
          initialBotPromptConfig={assignmentData.bot_prompt_config}
          initialStudentInstructions={assignmentData.student_instructions ?? ""}
          initialShowRubric={assignmentData.show_rubric ?? true}
          initialShowRubricPoints={assignmentData.show_rubric_points ?? true}
          initialUseStarDisplay={assignmentData.use_star_display ?? false}
          initialStarScale={assignmentData.star_scale ?? 5}
          initialRequireAllAttempts={assignmentData.require_all_attempts ?? false}
          initialSharedContextEnabled={assignmentData.shared_context_enabled ?? false}
          initialSharedContext={assignmentData.shared_context ?? ""}
          initialEvaluationPrompt={assignmentData.evaluation_prompt ?? ""}
          initialFeedbackFocus={assignmentData.feedback_focus == null ? undefined : parseFeedbackFocusAreas(assignmentData.feedback_focus)}
          initialExperienceRatingEnabled={assignmentData.experience_rating_enabled ?? false}
          initialExperienceRatingRequired={assignmentData.experience_rating_required ?? false}
          initialConversationFeedbackEnabled={assignmentData.conversation_feedback_enabled ?? true}
          initialFeedbackRequiresApproval={assignmentData.feedback_requires_approval ?? false}
          initialBatchGradeRelease={assignmentData.batch_grade_release ?? false}
          initialAllowCopyPaste={assignmentData.allow_copy_paste ?? false}
          initialTabSwitchPolicy={assignmentData.tab_switch_policy ?? "warn"}
          initialTabSwitchMaxLeaves={assignmentData.tab_switch_max_leaves ?? 3}
          initialFileSubmissionConfig={assignmentData.file_submission_config ?? null}
          initialDynamicGenerationPrompt={assignmentData.dynamic_generation_prompt ?? ""}
          initialIsDraft={assignmentData.status === "draft"}
          initialDocumentIds={documentIds}
          onSubmit={handleSubmit}
          onSaveForPreview={handleSaveForPreview}
          onCancel={() => router.back()}
        />
      </div>
    </PageLayout>
  );
}
