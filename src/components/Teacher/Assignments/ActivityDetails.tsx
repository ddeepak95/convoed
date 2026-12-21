import type { ReactNode } from "react";
import MarkdownContent from "@/components/Shared/MarkdownContent";
import { DisplayBlock, DisplayBoolean, DisplayField, DisplayList, DisplayText } from "@/components/ui/display";
import { getActivityTypeDefinition, getActivityTypeLabels } from "@/lib/activityTypes/registry";
import { SYSTEM_TEMPLATE_ID_TO_KIND } from "@/lib/activityTypes/templates";
import { DEFAULT_TAB_SWITCH_POLICY } from "@/lib/integrity/constants";
import { getLocaleLabel } from "@/lib/locales";
import { buildDefaultDynamicGenerationPrompt } from "@/lib/promptTemplates";
import { allowedFileTypesFromConfig, defaultResponderFields, teacherPromptOrFocus, type Assignment } from "@/types/assignment";
import { InteractionDetails, Section, item } from "./ConfigurationDisplay";
import { fileUploadLabel } from "./interactionModes";
import { PublicActivityLink } from "./PublicActivityLink";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return <DisplayField inline className={item} label={label}>{children}</DisplayField>;
}

function Status({ label, value }: { label: string; value?: boolean }) {
  return <Row label={label}><DisplayBoolean value={value ?? false} /></Row>;
}

function Detail({ label, value }: { label: string; value?: string | null }) {
  return (
    <DisplayField className={item} label={label}>
      <DisplayBlock value={value} />
    </DisplayField>
  );
}

function Questions({ assignment }: { assignment: Assignment }) {
  const labels = {
    ...getActivityTypeLabels(assignment.activity_type ?? "learning"),
    ...assignment.activity_definition_snapshot?.labels,
  };
  const uploads = assignment.file_submission_config?.required;
  if (!assignment.questions?.length) {
    return <Section title="Questions"><p className={item}>No questions yet.</p></Section>;
  }
  return assignment.questions.map((question, index) => {
    const dynamicPrompt = uploads && question.dynamic_prompt;
    const dynamicRubric = uploads && question.dynamic_rubric;
    return (
      <Section key={question.id || index} title={`${labels.question} ${index + 1}`} points={question.total_points}>
        {dynamicPrompt && <Status label="Dynamic question" value />}
        <Detail
          label={dynamicPrompt ? "Guidelines for the question" : labels.question}
          value={dynamicPrompt ? teacherPromptOrFocus(question) : question.prompt}
        />
        {dynamicRubric ? (
          <>
            <Status label="Dynamic rubric" value />
            <p className={item}>The rubric and expected answer are generated from each student&apos;s uploaded files.</p>
          </>
        ) : (
          <>
            <DisplayField className={item} label={labels.rubric}>
              {question.rubric?.length ? (
                <ul className="divide-y">
                  {question.rubric.map((criterion, i) => (
                    <li className="flex items-start justify-between gap-4 py-2" key={i}>
                      <DisplayText value={criterion.item} />
                      <span className="shrink-0 font-medium">{criterion.points} pts</span>
                    </li>
                  ))}
                </ul>
              ) : <DisplayText value={null} emptyText="No criteria" />}
            </DisplayField>
            <Detail label={labels.expectedAnswer} value={question.expected_answer} />
          </>
        )}
      </Section>
    );
  });
}

export function ActivityContent({ assignment, template, showLanguage }: {
  assignment: Assignment;
  template?: { name: string; description: string | null } | null;
  showLanguage: boolean;
}) {
  const mode = assignment.assessment_mode ?? "voice";
  const kind = assignment.activity_type ?? "learning";
  const templateId = assignment.activity_template_id;
  const fallbackKind = templateId ? SYSTEM_TEMPLATE_ID_TO_KIND[templateId] : kind;
  const fallbackName = fallbackKind ? getActivityTypeDefinition(fallbackKind).label : "Current template";
  const files = assignment.file_submission_config;
  const definition = assignment.activity_definition_snapshot ?? getActivityTypeDefinition(kind);
  const customPrompt = assignment.dynamic_generation_prompt?.trim();
  const guidance = customPrompt && customPrompt !== buildDefaultDynamicGenerationPrompt().trim()
    ? customPrompt
    : definition.generation?.dynamicGenerationGuidance;
  const dynamic = assignment.questions?.some(q => q.dynamic_prompt || q.dynamic_rubric);

  return (
    <>
      {assignment.student_instructions?.trim() && (
        <Section title="Instructions">
          <div className={item}><MarkdownContent content={assignment.student_instructions} /></div>
        </Section>
      )}
      <Section title="Activity details">
        <DisplayField className={item} label="Activity Template">
          <DisplayText className="font-semibold" value={template?.name ?? fallbackName} />
          {template?.description && <p className="mt-1 text-muted-foreground">{template.description}</p>}
        </DisplayField>
        <InteractionDetails collapsible interactionType={mode} config={assignment.bot_prompt_config?.multimodal_interaction} />
        {showLanguage && (
          <>
            <Row label={kind === "speaking_practice" ? "Learning language" : "Primary language"}>
              <DisplayText value={getLocaleLabel(assignment.preferred_language || "en")} />
            </Row>
            <Status label="Lock language for students" value={assignment.lock_language} />
          </>
        )}
        <Status label="Additional context for AI" value={assignment.shared_context_enabled} />
        {assignment.shared_context_enabled && <Detail label="Context" value={assignment.shared_context} />}
        <Status label={fileUploadLabel(mode !== "static_text")} value={files?.required} />
        {files?.required && (
          <>
            <Status label="Allow multiple file uploads" value={files.allow_multiple} />
            <Row label="Allowed file types"><DisplayList items={allowedFileTypesFromConfig(files)} /></Row>
            <Detail label="File upload instructions" value={files.instructions} />
            {dynamic && guidance && <Detail label="Dynamic generation guidelines" value={guidance} />}
          </>
        )}
      </Section>
      <Questions assignment={assignment} />
    </>
  );
}

const tabPolicies = {
  allow: "Allow (log only, no warning)",
  warn: "Warn when returning to the tab",
  block_after_threshold: "Block after the maximum number of tab leaves",
};
const fieldTypes = { text: "Text", email: "Email", tel: "Phone", select: "Dropdown" };

function PublicAccess({ assignment }: { assignment: Assignment }) {
  const fields = assignment.responder_fields_config ?? defaultResponderFields();
  return (
    <Section title="Public Access">
      <Status label="Public access" value={assignment.is_public} />
      {assignment.is_public && (
        <>
          <div className={item}>
            <PublicActivityLink displayOnly activity={{
              id: assignment.assignment_id, draft: assignment.status === "draft", savedPublic: true,
            }} />
          </div>
          <h3 className="px-1 pt-2 text-sm font-semibold">Responder information</h3>
          {fields.length ? fields.map((field, index) => (
            <DisplayField className={item} key={index} label={field.label}>
              <p>{fieldTypes[field.type]} · {field.required ? "Required" : "Optional"}</p>
              <p>Field name <DisplayText className="font-mono" value={field.field} /></p>
              {field.type === "select"
                ? <DisplayList items={field.options ?? []} emptyText="No options" />
                : field.placeholder && <DisplayText value={field.placeholder} />}
            </DisplayField>
          )) : <p className={item}>No responder fields configured.</p>}
        </>
      )}
    </Section>
  );
}

export function ActivityConfig({ assignment: a }: { assignment: Assignment }) {
  const multimodal = a.assessment_mode === "multimodal";
  const graded = !multimodal || a.conversation_feedback_enabled !== false;
  const policy = a.tab_switch_policy ?? DEFAULT_TAB_SWITCH_POLICY;
  const rubric = a.show_rubric ?? true;
  return (
    <>
      <Section title="Attempts & Completion">
        <Row label="Maximum attempts">{a.max_attempts ?? 1}</Row>
        <Status label="Require all questions attempted to complete" value={a.require_all_attempts} />
      </Section>
      <Section title="Student Experience">
        {multimodal && <Status label="Generate feedback and scores" value={graded} />}
        {graded && <Status label="Require teacher review before releasing final scores" value={a.feedback_requires_approval} />}
        {graded && a.feedback_requires_approval && (
          <Row label="Release timing">{a.batch_grade_release ? "Release all scores together" : "Release each score after review"}</Row>
        )}
        <Status label="Experience rating" value={a.experience_rating_enabled} />
        {a.experience_rating_enabled && <Status label="Require rating" value={a.experience_rating_required} />}
      </Section>
      <Section title="Activity Integrity">
        <Status label="Allow copy and paste" value={a.allow_copy_paste} />
        <Row label="Tab switching">{tabPolicies[policy]}</Row>
        {policy === "block_after_threshold" && <Row label="Maximum tab leaves allowed">{a.tab_switch_max_leaves ?? 3}</Row>}
      </Section>
      <Section title="Display Settings">
        <Status label="Show rubric to students" value={rubric} />
        {rubric && <Status label="Show point values" value={a.show_rubric_points ?? true} />}
        {graded && <Status label="Show scores as stars to students" value={a.use_star_display} />}
        {graded && a.use_star_display && <Row label="Star scale">{a.star_scale ?? 5}</Row>}
      </Section>
      <PublicAccess assignment={a} />
    </>
  );
}
