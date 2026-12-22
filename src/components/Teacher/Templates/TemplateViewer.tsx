"use client";

import { useState, type ReactNode } from "react";
import { TemplateTrial } from "./LazyTemplateTrial";
import { DisplayText } from "@/components/ui/display";
import type { ActivityTemplateRow } from "@/lib/queries/activityTemplates";
import { initialTrialExample } from "@/lib/templates/trial";
import { toEditorDefinition } from "./adapters";
import dynamic from "next/dynamic";

const TemplateConfiguration = dynamic(
  () => import("./TemplateConfiguration").then((mod) => mod.TemplateConfiguration),
  { loading: () => <div role="status">Loading configuration...</div> },
);

export function TemplateViewer({ template, header, classDbId }: {
  template: ActivityTemplateRow;
  header: ReactNode;
  classDbId?: string;
}) {
  const [example, setExample] = useState(template.definition.previewExample ?? initialTrialExample);
  return (
    <div className="min-w-0 space-y-6 [overflow-wrap:anywhere]">
      <div className="space-y-3">
        {header}
        <DisplayText className="block text-sm" value={template.description} emptyText="No description" />
      </div>
      <TemplateConfiguration definition={toEditorDefinition(template.definition)} />
      <div className="sticky bottom-0 z-10 flex justify-center border-t bg-background/95 py-3 backdrop-blur">
        <TemplateTrial
          readOnly
          example={example}
          setExample={setExample}
          definition={template.definition}
          templateId={template.id}
          classDbId={classDbId ?? null}
        />
      </div>
    </div>
  );
}
