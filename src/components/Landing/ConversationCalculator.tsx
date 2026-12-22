"use client";

import { useEffect, useId, useState } from "react";
import { AudioLines, Keyboard, Mic } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { calculatorInputs, calculatorUrl, defaultInputs, estimateConversations, estimateNote, formatCredits } from "@/lib/conversationEstimate";

const presentation = {
  text: { icon: Keyboard, color: "#c8376c", tint: "#faebf0", description: "Students read and type their replies." },
  audio: { icon: Mic, color: "#6A7FDB", tint: "#eaedfa", description: "Students record each answer and hear a spoken reply." },
  live: { icon: AudioLines, color: "#087c86", tint: "#e9fbfc", description: "Students speak with the AI in a live voice session." },
};

function updateUrl(inputs: typeof defaultInputs) {
  const href = calculatorUrl(window.location.href, inputs);
  if (href !== window.location.href) window.history.replaceState(null, "", href);
}

export default function ConversationCalculator({ syncUrl = false }: { syncUrl?: boolean }) {
  const id = useId();
  const [inputs, setInputs] = useState(defaultInputs);
  const estimate = estimateConversations(inputs);

  useEffect(() => {
    if (!syncUrl) return;
    const pathname = window.location.pathname;
    function restore() {
      if (window.location.pathname !== pathname) return;
      const values = calculatorInputs(new URLSearchParams(window.location.search));
      setInputs(values);
      updateUrl(values);
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [syncUrl]);

  function field(name: keyof typeof inputs, label: string) {
    const fieldId = id + name;
    return (
      <div className="space-y-2">
        <Label htmlFor={fieldId}>{label}</Label>
        <Input id={fieldId} type="number" min={1} step={1} required value={inputs[name]}
          className="h-11 tabular-nums md:text-lg"
          onChange={event => {
            const next = { ...inputs, [name]: event.target.value };
            setInputs(next);
            if (syncUrl) updateUrl(next);
          }} />
      </div>
    );
  }

  return (
    <section aria-label="Conversation calculator">
      <Card className="mx-auto max-w-2xl px-6 pt-6 pb-1">
        <div className="grid gap-4 sm:grid-cols-2">
          {field("students", "Students")}
          {field("conversations", "Conversations per student")}
        </div>
        <Accordion type="single" collapsible>
          <AccordionItem value="settings" className="border-none">
            <AccordionTrigger>Advanced settings</AccordionTrigger>
            <AccordionContent>
              {field("turns", "Average exchanges per conversation")}
              <p className="mt-2 text-muted-foreground">
                One exchange includes a student response and an AI reply.
              </p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </Card>
      <div aria-live="polite" aria-atomic="true">
        {estimate ? <>
          <p className="my-6 text-center font-medium">
            {formatCredits(estimate.count)} total {estimate.count === 1 ? "conversation" : "conversations"} · {formatCredits(estimate.turns)} {estimate.turns === 1 ? "exchange" : "exchanges"} per conversation
          </p>
          <div className="grid gap-5 md:grid-cols-3">
            {estimate.estimates.map(mode => {
              const { icon: Icon, color, tint, description } = presentation[mode.key];
              return (
                <Card key={mode.key} className="flex flex-col">
                  <CardHeader className="flex-1">
                    <div className="mb-2 flex size-11 items-center justify-center rounded-full" style={{ backgroundColor: tint }}>
                      <Icon size={22} color={color} aria-hidden />
                    </div>
                    <CardTitle className="text-xl leading-tight">{mode.label}</CardTitle>
                    <CardDescription>{description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-1 tabular-nums [overflow-wrap:anywhere]">
                    <p className="text-4xl font-bold tracking-tight">{mode.price} <span className="text-sm font-normal">USD</span></p>
                    <p>{formatCredits(mode.credits)} estimated credits</p>
                    <p className="text-sm font-medium">
                      {mode.purchasePrice} to buy {formatCredits(mode.purchaseCredits)} credits
                    </p>
                    <p className="mt-4 border-t pt-4 text-sm">{mode.perStudent} per student</p>
                    <p className="text-sm text-muted-foreground">{formatCredits(mode.average)} credits per conversation on average</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          <p className="mx-auto my-6 max-w-3xl text-center text-sm text-muted-foreground">
            {estimateNote}
          </p>
        </> : <p className="my-6 text-center">Enter positive whole numbers within range for students, conversations and exchanges.</p>}
      </div>
    </section>
  );
}
