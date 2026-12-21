"use client";

import { useEffect, useRef, useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { DisplayBlock, DisplayBoolean, DisplayField, DisplayText } from "@/components/ui/display";
import {
  ADVANCED_LABEL_FIELDS, PRIMARY_LABEL_FIELDS, dynamicQuestionField,
} from "@/components/Platform/Templates/templateFields";
import { templateFeedbackEnabled } from "@/lib/activityTypes/types";
import type { TemplateDefinition } from "@/components/Platform/Templates/types";
import { listImplementedActions } from "@/lib/multimodal/actions/registry";
import { Section, InteractionDetails, item, surface } from "../Assignments/ConfigurationDisplay";
import { fileUploadLabel } from "../Assignments/interactionModes";

const subheading = "px-1 pt-3 text-sm font-semibold text-foreground/85";

function Prompt({ label, value, tooltip, emptyText }: {
  label: string;
  value?: string;
  tooltip?: string;
  emptyText?: string;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const [scrollable, setScrollable] = useState(false);

  useEffect(() => {
    const node = viewport.current;
    if (!node || !node.firstElementChild) return;
    const observer = new ResizeObserver(() => setScrollable(node.scrollHeight > node.clientHeight));
    observer.observe(node);
    observer.observe(node.firstElementChild);
    return () => observer.disconnect();
  }, [value]);

  if (!value?.trim()) {
    return (
      <DisplayField inline className={item} label={label} tooltip={tooltip}>
        <DisplayText value={value} emptyText={emptyText} />
      </DisplayField>
    );
  }

  return (
    <DisplayField className={item} label={label} tooltip={tooltip}>
      <div
        ref={viewport}
        role={scrollable ? "group" : undefined}
        aria-label={scrollable ? label : undefined}
        tabIndex={scrollable ? 0 : undefined}
        className="max-h-64 overflow-y-auto rounded-md focus-visible:outline-2 focus-visible:outline-ring"
      >
        <DisplayBlock className="bg-slate-100 font-mono text-[13px] leading-6 text-slate-900 dark:bg-slate-950/60 dark:text-slate-100" value={value} />
      </div>
    </DisplayField>
  );
}

export function TemplateConfiguration({ definition: def }: { definition: TemplateDefinition }) {
  const { interactionType, multimodal, fileSubmission, display } = def.defaults;
  const feedbackEnabled = templateFeedbackEnabled(def.defaults);
  const labels = ({ key, label }: { key: keyof TemplateDefinition["labels"]; label: string }) => (
    <DisplayField inline className={item} key={key} label={label}>
      <DisplayText value={def.labels[key]} />
    </DisplayField>
  );
  return (
    <>
      <Section title="General settings">
        <InteractionDetails interactionType={interactionType} config={multimodal.interactionConfig} />
        <DisplayField inline className={item} label={fileUploadLabel(interactionType !== "static_text")}>
          <DisplayBoolean value={fileSubmission.required} trueLabel="Yes" falseLabel="No" />
        </DisplayField>
        {feedbackEnabled && (
          <DisplayField inline className={item} label="Star rating display">
            <DisplayBoolean value={display.useStarDisplay} />
          </DisplayField>
        )}
      </Section>
      <Section title="Conversation">
        <Prompt label="Conversation system prompt" value={def.systemPrompt} />
        <div className="space-y-3">
          <h3 className={subheading}>Multimodal actions</h3>
          {listImplementedActions().map(action => {
            const enabled = multimodal.availableActions.includes(action.kind);
            const guidance = def.actionGuidance[action.kind];
            return (
              <div key={action.kind} className={`${surface} overflow-hidden`}>
                <DisplayField inline className="px-4 py-3" label={action.label} tooltip={action.description}>
                  <DisplayBoolean value={enabled} />
                </DisplayField>
                {enabled && <Prompt label="Guidance" value={guidance} />}
              </div>
            );
          })}
        </div>
        <Prompt label="First-question greeting" value={def.conversationStart.first_question} />
        <Prompt label="Subsequent-question greeting" value={def.conversationStart.subsequent_questions} />
        <Prompt label="Conversation end condition" value={def.endConditionInstruction} />
      </Section>
      <Section title="Evaluation & feedback">
        {interactionType === "multimodal" && (
          <DisplayField inline className={item} label="Generate feedback and scores">
            <DisplayBoolean value={feedbackEnabled} />
          </DisplayField>
        )}
        {feedbackEnabled && (
          <>
            <DisplayField className="pt-1" label="Feedback focus">
              {def.defaultFeedbackFocusAreas.length ? (
                <ol className="list-inside list-decimal space-y-2 marker:text-muted-foreground">
                  {def.defaultFeedbackFocusAreas.map((area, i) => (
                    <li key={i} className={item}>
                      <DisplayText className="font-medium" value={area.title} />
                      <DisplayText className="mt-1 block text-foreground/80" value={area.description} />
                    </li>
                  ))}
                </ol>
              ) : <DisplayText value={null} emptyText="No feedback criteria" />}
            </DisplayField>
            <Prompt label="Evaluator persona (system)" value={def.evaluationSystemPersona} />
            <Prompt label="Evaluation prompt (user)" value={def.evaluationPrompt} />
          </>
        )}
      </Section>
      {fileSubmission.required && (
        <Section title="Dynamic question generation">
          <Prompt
            label={dynamicQuestionField.label}
            tooltip={dynamicQuestionField.hint}
            value={def.generation.dynamicGenerationGuidance}
          />
        </Section>
      )}
      <Section title="Field labels">
        <div className="space-y-2.5">{PRIMARY_LABEL_FIELDS.map(labels)}</div>
        <Accordion type="single" collapsible>
          <AccordionItem className="border-0 px-1" value="advanced-labels">
            <AccordionTrigger>Advanced labels</AccordionTrigger>
            <AccordionContent className="p-1">
              <div className="space-y-2.5">{ADVANCED_LABEL_FIELDS.map(labels)}</div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </Section>
    </>
  );
}
