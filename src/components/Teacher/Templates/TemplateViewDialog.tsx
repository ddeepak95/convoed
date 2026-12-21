"use client";

import { useRef, useState, type RefObject } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { ActivityTemplateRow } from "@/lib/queries/activityTemplates";
import { TemplateReadOnly } from "./TemplateReadOnly";

export function useTemplateViewer() {
  const [template, setTemplate] = useState<ActivityTemplateRow | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  return {
    openTemplate(row: ActivityTemplateRow, button: HTMLButtonElement) {
      trigger.current = button;
      setTemplate(row);
    },
    dialogProps: { template, trigger, onClose: () => setTemplate(null) },
  };
}

export function TemplateViewDialog({ template, trigger, classDbId, onClose }: {
  template: ActivityTemplateRow | null;
  trigger: RefObject<HTMLButtonElement | null>;
  classDbId?: string;
  onClose: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  return (
    <Dialog open={!!template} onOpenChange={open => { if (!open) onClose(); }}>
      <DialogContent
        className="max-h-[90vh] max-w-4xl overflow-y-auto"
        aria-describedby={undefined}
        onOpenAutoFocus={event => {
          if (!heading.current) return;
          event.preventDefault();
          heading.current.focus({ preventScroll: true });
        }}
        onCloseAutoFocus={event => {
          if (!trigger.current?.isConnected) return;
          event.preventDefault();
          trigger.current.focus({ preventScroll: true });
        }}
      >
        {template && (
          <TemplateReadOnly
            classDbId={classDbId}
            template={template}
            title={
              <DialogTitle asChild>
                <h1 ref={heading} tabIndex={-1} className="text-2xl font-semibold focus:outline-none">
                  {template.name}
                </h1>
              </DialogTitle>
            }
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
