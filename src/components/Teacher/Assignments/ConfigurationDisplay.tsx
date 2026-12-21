import type { ReactNode } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { DisplayBoolean, DisplayField, DisplayList, DisplayText } from "@/components/ui/display";
import { SettingsCard } from "@/components/ui/settings-card";
import type { MultimodalInteractionConfig } from "@/lib/multimodal/turnConfig";
import { ASSESSMENT_MODE_OPTIONS } from "@/lib/settings/registry";
import { effectiveInteractionModes, SPEECH_MODE_OPTIONS } from "./interactionModes";

export const surface = "rounded-lg bg-white ring-1 ring-foreground/5 dark:bg-muted";
export const item = `${surface} px-4 py-3`;

export function Section({ title, children, points }: { title: string; children: ReactNode; points?: number }) {
  return (
    <SettingsCard className="min-w-0 overflow-hidden rounded-xl bg-muted/70 p-0 dark:bg-muted/40">
      <h2 className="flex flex-wrap items-center justify-between gap-2 border-b bg-primary/10 px-4 py-3 text-lg font-semibold">
        <span className="[overflow-wrap:anywhere]">{title}</span>
        {points != null && (
          <span className="text-sm font-medium tabular-nums">{points} {points === 1 ? "point" : "points"}</span>
        )}
      </h2>
      <div className="space-y-2.5 p-3 sm:p-4">{children}</div>
    </SettingsCard>
  );
}

export function InteractionDetails({ interactionType, config = {}, collapsible = false }: {
  interactionType: string;
  config?: MultimodalInteractionConfig;
  collapsible?: boolean;
}) {
  const mode = ASSESSMENT_MODE_OPTIONS.find(option => option.value === interactionType);
  if (collapsible && interactionType === "multimodal") {
    return (
      <Accordion type="single" collapsible className={surface}>
        <AccordionItem value="interaction" className="border-0">
          <AccordionTrigger className="gap-2 px-4 py-3 hover:no-underline">
            <span className="text-foreground/80">Interaction type</span>
            <span className="ml-auto font-semibold">{mode?.label ?? interactionType}</span>
          </AccordionTrigger>
          <AccordionContent className="pb-0">
            <MultimodalDetails config={config} />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    );
  }
  return (
    <div className={`${surface} overflow-hidden`}>
      <DisplayField inline className="px-4 py-3" label="Interaction type">
        <DisplayText className="font-semibold" value={mode?.label ?? interactionType} />
      </DisplayField>
      {interactionType === "multimodal" && <MultimodalDetails config={config} />}
    </div>
  );
}

function MultimodalDetails({ config }: { config: MultimodalInteractionConfig }) {
  const realtime = config.realtimeConversation ?? false;
  const { inputModes, speechMode } = effectiveInteractionModes(
    realtime, config.realtimeTextEnabled ?? true, config.input?.modes ?? ["audio"], config.output?.speechMode ?? "automatic",
  );
  return (
    <div className="space-y-2 border-t bg-primary/5 p-3">
      <h3 className="px-1 text-sm font-semibold">Multimodal settings</h3>
      <DisplayField inline className={item} label="Realtime conversation" tooltip="Learners can interrupt the tutor by speaking.">
        <DisplayBoolean value={realtime} />
      </DisplayField>
      <DisplayField inline className={item} label="Student input">
        <DisplayList items={inputModes.map(mode => mode === "audio" ? "Voice" : "Text")} />
      </DisplayField>
      <DisplayField inline className={item} label="Tutor speech">
        <DisplayText value={SPEECH_MODE_OPTIONS.find(option => option.value === speechMode)?.label ?? speechMode} />
      </DisplayField>
    </div>
  );
}
