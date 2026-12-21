"use client";
import {
  useCallback,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
} from "react";
import { CircleCheck, Loader2, Sparkles } from "lucide-react";
import {
  initialMagicDialog,
  magicDialogFrames,
  magicDialogReducer,
} from "./magicDialog";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import type { AuthoringTurn } from "@/lib/activityAuthoring";

export interface MagicAuthoringProps<Changes> {
  subject: "activity" | "template";
  mode: "create" | "edit";
  getForm: () => object;
  turns: AuthoringTurn[];
  disabled: boolean;
  unavailableMessage?: string;
  pending: boolean;
  setPending: (pending: boolean) => void;
  apply: (changes: Changes) => void;
  append: (turn: AuthoringTurn) => void;
  generateChanges: (
    form: object,
    prompt: string,
    history: AuthoringTurn[],
  ) => Promise<{ summary: string; changes: Changes | null }>;
}

export function MagicAuthoring<Changes>({
  subject,
  mode,
  getForm,
  turns,
  disabled,
  unavailableMessage,
  pending,
  setPending,
  apply,
  append,
  generateChanges,
}: MagicAuthoringProps<Changes>) {
  const [{ open, step }, dispatch] = useReducer(
    magicDialogReducer,
    mode,
    initialMagicDialog,
  );
  const showManualChoice = step === "welcome";
  const creating = showManualChoice || step === "create";
  const completed = step === "completed";
  const title =
    creating || step === "clarify" ? "Magic Create" : "Magic Edit with AI";
  const item = subject === "activity" ? "activity" : "activity template";
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const fromButton = useRef(false);
  const okRef = useRef<HTMLButtonElement>(null);
  const animation = useRef<Animation | null>(null);
  const request = useRef(0);
  const promptRef = useRef<HTMLTextAreaElement>(null);
  const [prompt, setPrompt] = useState("");
  const [error, setError] = useState("");
  const [fieldsUpdated, setFieldsUpdated] = useState(false);
  const latest = useRef(getForm);
  useLayoutEffect(() => {
    latest.current = getForm;
  }, [getForm]);

  useLayoutEffect(() => {
    if (completed && open) okRef.current?.focus();
  }, [completed, open]);

  const moveDialog = useCallback((dialog: HTMLDivElement, opening: boolean) => {
    const button = triggerRef.current?.getBoundingClientRect();
    if (
      !dialog.animate ||
      !button?.width ||
      !button.height ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return null;

    // Measure the resting position without the default dialog zoom.
    dialog.style.animationName = "none";
    const bounds = dialog.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return null;
    const timing: KeyframeAnimationOptions = {
      duration: 520,
      easing: "cubic-bezier(.45, 0, .3, 1)",
      direction: opening ? "reverse" : "normal",
      fill: opening ? "none" : "forwards",
    };
    const overlay = overlayRef.current;
    if (overlay) {
      overlay.style.animationName = "none";
      overlay.animate([{ opacity: 1 }, { opacity: 0 }], timing);
    }
    return dialog.animate(magicDialogFrames(bounds, button), timing);
  }, []);

  // The portalled content mounts after the trigger, even on the first click.
  const attachDialog = useCallback(
    (node: HTMLDivElement | null) => {
      dialogRef.current = node;
      if (!node) {
        animation.current?.cancel();
        animation.current = null;
      } else if (fromButton.current) {
        fromButton.current = false;
        moveDialog(node, true);
      }
    },
    [moveDialog],
  );

  function handleOpenChange(next: boolean) {
    fromButton.current = next;
    if (!next && pending) {
      // Ignore a late reply if the user returned to manual editing.
      request.current++;
      setPending(false);
    }
    dispatch(next ? "open" : "close");
  }

  function acknowledge() {
    if (animation.current) return;
    const dialog = dialogRef.current;
    animation.current = dialog && moveDialog(dialog, false);
    if (!animation.current) return handleOpenChange(false);
    animation.current.onfinish = () => handleOpenChange(false);
  }

  async function generate() {
    const id = ++request.current;
    const snapshot = JSON.stringify(getForm());
    setError("");
    setFieldsUpdated(false);
    setPending(true);
    try {
      const result = await generateChanges(
        JSON.parse(snapshot),
        prompt,
        turns.slice(-12),
      );
      if (id !== request.current) return;
      if (JSON.stringify(latest.current()) !== snapshot)
        throw new Error(
          "Your form changed during generation. Send the request again to use your edits.",
        );
      if (result.changes) {
        apply(result.changes);
        setFieldsUpdated(step === "edit");
      }
      dispatch(result.changes ? "applied" : "clarify");
      append({ id: crypto.randomUUID(), prompt, reply: result.summary });
      setPrompt("");
    } catch (e) {
      if (id !== request.current) return;
      setError(
        e instanceof Error ? e.message : "Generation failed. Please retry.",
      );
    } finally {
      if (id === request.current) setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button ref={triggerRef} type="button" variant="outline">
          <Sparkles aria-hidden="true" /> {title}
        </Button>
      </DialogTrigger>
      <DialogContent
        ref={attachDialog}
        overlayRef={overlayRef}
        className={
          completed
            ? "max-h-[90dvh] overflow-y-auto sm:max-w-sm data-[state=closed]:animate-none"
            : "max-h-[90dvh] overflow-y-auto sm:max-w-xl"
        }
        onOpenAutoFocus={(event) => {
          if (promptRef.current && !promptRef.current.disabled) {
            event.preventDefault();
            promptRef.current.focus();
          }
        }}
      >
        {completed ? (
          <>
            <DialogHeader className="items-center sm:text-center">
              <CircleCheck
                className="mb-2 size-10 text-primary"
                aria-hidden="true"
              />
              <DialogTitle>Completed</DialogTitle>
              <DialogDescription>
                Let me know if you need any edits.
              </DialogDescription>
            </DialogHeader>
            <Button type="button" ref={okRef} onClick={acknowledge}>
              OK
            </Button>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>
                {creating ? `Create an ${item} with AI` : title}
              </DialogTitle>
              <DialogDescription>
                {creating
                  ? "Describe what you have in mind. You can review and edit the result before saving."
                  : `Changes appear in your ${subject} form. Save the ${subject} to keep this conversation.`}
              </DialogDescription>
            </DialogHeader>
            {turns.length > 0 && (
              <div
                role="log"
                aria-label={subject + " conversation"}
                className="max-h-[35dvh] space-y-3 overflow-y-auto"
              >
                {turns.map((turn) => (
                  <div key={turn.id} className="space-y-2 text-sm">
                    <p className="ml-6 whitespace-pre-wrap break-words rounded-md bg-muted px-3 py-2">
                      <span className="sr-only">You: </span>
                      {turn.prompt}
                    </p>
                    <p className="whitespace-pre-wrap break-words">
                      <span className="sr-only">AI: </span>
                      {turn.reply}
                    </p>
                  </div>
                ))}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="authoring-prompt">
                {creating
                  ? "Describe your " + item
                  : step === "clarify"
                    ? "Your reply"
                    : "What would you like to change?"}
              </Label>
              <Textarea
                ref={promptRef}
                id="authoring-prompt"
                rows={4}
                maxLength={12000}
                value={prompt}
                placeholder={
                  creating
                    ? subject === "activity"
                      ? "Create a five-question activity about photosynthesis for grade 6 students."
                      : "Create a Socratic tutoring template that asks one question at a time and gives hints before revealing answers."
                    : undefined
                }
                disabled={pending}
                onChange={(event) => setPrompt(event.target.value)}
              />
              {(error || unavailableMessage) && (
                <p role="alert" className="text-sm text-destructive">
                  {error || unavailableMessage}
                </p>
              )}
              <p
                role="status"
                className="text-sm text-muted-foreground empty:sr-only"
              >
                {fieldsUpdated &&
                  (subject === "activity"
                    ? "Activity fields updated."
                    : "Template fields updated.")}
              </p>
            </div>
            <DialogFooter
              className={
                creating
                  ? "flex-col gap-3 sm:flex-col"
                  : "gap-2 sm:flex-row-reverse sm:justify-start"
              }
            >
              <Button
                type="button"
                disabled={
                  pending || disabled || !!unavailableMessage || !prompt.trim()
                }
                onClick={generate}
              >
                {pending ? (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                ) : (
                  creating && <Sparkles aria-hidden="true" />
                )}
                {pending
                  ? "Generating…"
                  : creating
                    ? "Create with AI"
                    : "Send request"}
              </Button>
              {showManualChoice && (
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="h-px flex-1 bg-border" />
                  or
                  <span className="h-px flex-1 bg-border" />
                </div>
              )}
              {step !== "create" && (
                <DialogClose asChild>
                  <Button type="button" variant="outline">
                    {showManualChoice ? "Create manually" : "Back to " + subject}
                  </Button>
                </DialogClose>
              )}
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
