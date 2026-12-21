"use client";

import { useState } from "react";
import { dynamicQuestionHelp, dynamicRubricHelp } from "@/components/Shared/dynamicQuestionHelp";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogClose,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import RubricItemRow from "@/components/Teacher/Assignments/RubricItemRow";
import { QuestionPromptOverrideEditor } from "@/components/Teacher/Assignments/QuestionPromptOverrideEditor";
import {
  Question,
  RubricItem,
  QuestionPromptOverride,
} from "@/types/assignment";
import { getActivityTypeLabels } from "@/lib/activityTypes/registry";
import type { TemplateDefinition } from "@/lib/activityTypes/templates";
import type { ActivityType } from "@/lib/promptTemplates";
import { fileUploadLabel } from "./interactionModes";
import { InfoTooltip } from "@/components/ui/info-tooltip";
import {
  ArrowUp,
  ArrowDown,
  Trash2,
  Bot,
} from "lucide-react";

interface QuestionCardProps {
  question: Question;
  index: number;
  totalQuestions: number;
  onChange: (
    index: number,
    field: keyof Question,
    value: Question[keyof Question],
  ) => void;
  onRubricChange: (
    questionIndex: number,
    rubricIndex: number,
    field: keyof RubricItem,
    value: string | number,
  ) => void;
  onAddRubricItem: (questionIndex: number) => void;
  onRemoveRubricItem: (questionIndex: number, rubricIndex: number) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onDelete: (index: number) => void;
  disabled?: boolean;
  /** Hides add/remove/reorder/override actions entirely (view mode) rather than just disabling them. */
  readOnly?: boolean;
  /** When true, per-question dynamic toggles are enabled. */
  fileSubmissionEnabled?: boolean;
  conversation: boolean;
  // Bot prompt override props (optional - only shown when bot config is enabled)
  showBotOverride?: boolean;
  questionOverride?: QuestionPromptOverride;
  onQuestionOverrideChange?: (
    questionId: string,
    override: QuestionPromptOverride | undefined,
  ) => void;
  defaultSystemPrompt?: string;
  defaultConversationStart?: string;
  /** Activity type — drives field labels (e.g. Question → Scenario). */
  activityType?: ActivityType;
  templateDefinition?: TemplateDefinition | null;
}

export default function QuestionCard({
  question,
  index,
  totalQuestions,
  onChange,
  onRubricChange,
  onAddRubricItem,
  onRemoveRubricItem,
  onMoveUp,
  onMoveDown,
  onDelete,
  disabled = false,
  readOnly = false,
  fileSubmissionEnabled = false,
  conversation,
  showBotOverride = false,
  questionOverride,
  onQuestionOverrideChange,
  defaultSystemPrompt = "",
  defaultConversationStart = "",
  activityType = "learning",
  templateDefinition,
}: QuestionCardProps) {
  const labels = templateDefinition?.labels ?? getActivityTypeLabels(activityType);
  const [isBotOverrideOpen, setIsBotOverrideOpen] = useState(false);

  const dynamicPrompt = fileSubmissionEnabled && question.dynamic_prompt === true;
  const dynamicRubric = fileSubmissionEnabled && question.dynamic_rubric === true;

  function renderDynamicToggle(field: "dynamic_prompt" | "dynamic_rubric") {
    const isPrompt = field === "dynamic_prompt";
    const name = isPrompt ? "Dynamic question" : "Dynamic rubric";
    const id = `dynamic-${isPrompt ? "prompt" : "rubric"}-${index}`;
    const needsUpload = !fileSubmissionEnabled && !disabled && !readOnly;

    return (
      <div className="flex items-center gap-2 shrink-0">
        <InfoTooltip text={isPrompt ? dynamicQuestionHelp : dynamicRubricHelp} />
        <Label htmlFor={id} className="text-xs font-normal text-muted-foreground">Dynamic</Label>
        {needsUpload ? (
          <Dialog>
            <DialogTrigger asChild>
              <Switch
                id={id}
                checked={false}
                aria-disabled="true"
                aria-label={name}
                className="opacity-50"
              />
            </DialogTrigger>
            <DialogContent className="max-w-sm">
              <DialogHeader>
                <DialogTitle>Enable file uploads first</DialogTitle>
                <DialogDescription>
                  To turn on {isPrompt ? "dynamic questions" : "dynamic rubrics"}, check
                  {" "}<strong>{fileUploadLabel(conversation)}</strong> above on the Content tab.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button">Got it</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        ) : (
          <Switch
            id={id}
            aria-label={name}
            checked={isPrompt ? dynamicPrompt : dynamicRubric}
            onCheckedChange={(checked) => onChange(index, field, checked)}
            disabled={disabled || readOnly}
          />
        )}
      </div>
    );
  }

  // Validate rubric points match total points (skip when rubric is generated later)
  const validateRubricPoints = () => {
    if (dynamicRubric) return null;
    const validRubricItems = question.rubric.filter(
      (item) => item.item.trim() && item.points > 0,
    );
    if (validRubricItems.length === 0) return null;

    const rubricSum = validRubricItems.reduce(
      (sum, item) => sum + (item.points || 0),
      0,
    );
    if (rubricSum !== question.total_points) {
      return `Rubric points (${rubricSum}) must equal total points (${question.total_points})`;
    }
    return null;
  };

  const rubricValidationError = validateRubricPoints();

  return (
    <div className="border rounded-lg p-6 space-y-4 bg-card">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">
          {labels.question} {index + 1}
        </h3>
        {!readOnly && (
          <div className="flex gap-2">
            {showBotOverride && onQuestionOverrideChange && (
              <Button
                type="button"
                variant={questionOverride ? "default" : "ghost"}
                size="icon"
                onClick={() => setIsBotOverrideOpen(true)}
                disabled={disabled}
                title="Configure bot behavior for this question"
                className={
                  questionOverride ? "bg-primary/90 hover:bg-primary" : ""
                }
              >
                <Bot className="h-4 w-4" />
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onMoveUp(index)}
              disabled={disabled || index === 0}
              title="Move up"
            >
              <ArrowUp className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onMoveDown(index)}
              disabled={disabled || index === totalQuestions - 1}
              title="Move down"
            >
              <ArrowDown className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onDelete(index)}
              disabled={disabled || totalQuestions === 1}
              title="Delete question"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor={`totalPoints-${index}`}>
          Total Points <span className="text-destructive">*</span>
        </Label>
        <Input
          id={`totalPoints-${index}`}
          type="number"
          value={question.total_points || ""}
          onChange={(e) => {
            const value = parseInt(e.target.value, 10);
            onChange(
              index,
              "total_points",
              isNaN(value) ? 0 : Math.max(0, value),
            );
          }}
          disabled={disabled}
          readOnly={readOnly}
          min={0}
          className="w-32"
        />
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Label
            htmlFor={`prompt-${index}`}
            className="text-sm font-medium min-w-0 flex-1"
          >
            {dynamicPrompt ? "Guidelines for the question" : labels.question}{" "}
            <span className="text-destructive">*</span>
          </Label>
          {renderDynamicToggle("dynamic_prompt")}
        </div>
        <Textarea
          id={`prompt-${index}`}
          value={
            dynamicPrompt
              ? (question.question_focus ?? "")
              : question.prompt
          }
          onChange={(e) =>
            dynamicPrompt
              ? onChange(index, "question_focus", e.target.value)
              : onChange(index, "prompt", e.target.value)
          }
          disabled={disabled}
          readOnly={readOnly}
          placeholder={
            dynamicPrompt
              ? "Describe what the generated question should cover (guidelines for the AI)"
              : labels.questionPlaceholder
          }
          rows={4}
        />
      </div>

      {!dynamicRubric ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <Label className="text-sm font-medium">
              {labels.rubric} <span className="text-destructive">*</span>
            </Label>
            {renderDynamicToggle("dynamic_rubric")}
          </div>
          <div className="flex gap-8 mt-2 text-sm text-muted-foreground">
            <span>{labels.rubricItemNoun}</span>
            <span className="ml-auto">Points</span>
          </div>

          <div className="space-y-2">
            {question.rubric.map((item, rubricIndex) => (
              <RubricItemRow
                key={rubricIndex}
                item={item}
                index={rubricIndex}
                onChange={(rubricIdx, field, value) =>
                  onRubricChange(index, rubricIdx, field, value)
                }
                onRemove={(rubricIdx) => onRemoveRubricItem(index, rubricIdx)}
                disabled={disabled}
                hideRemove={readOnly}
                readOnly={readOnly}
                itemPlaceholder={labels.rubricItemPlaceholder}
              />
            ))}
          </div>

          {rubricValidationError && (
            <p className="text-sm text-destructive">{rubricValidationError}</p>
          )}

          {!readOnly && (
            <Button
              type="button"
              variant="outline"
              onClick={() => onAddRubricItem(index)}
              disabled={disabled}
              size="sm"
            >
              Add {labels.rubricItemNoun}
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-2 rounded-md border border-dashed p-4 bg-muted/20">
          <div className="flex items-center justify-between gap-3">
            <Label className="text-sm font-medium">{labels.rubric}</Label>
            {renderDynamicToggle("dynamic_rubric")}
          </div>
          <p className="text-xs text-muted-foreground">
            Rubric and expected answer will be generated from each
            student&apos;s uploaded files when they continue past the upload
            step.
          </p>
        </div>
      )}

      {!dynamicRubric && (
        <div className="space-y-2">
          <Label htmlFor={`expectedAnswer-${index}`}>{labels.expectedAnswer}</Label>
          <Textarea
            id={`expectedAnswer-${index}`}
            value={question.expected_answer || ""}
            onChange={(e) => onChange(index, "expected_answer", e.target.value)}
            disabled={disabled}
            readOnly={readOnly}
            placeholder={labels.expectedAnswerPlaceholder}
            rows={4}
          />
          <p className="text-xs text-muted-foreground">
            {labels.expectedAnswerHelp}
          </p>
        </div>
      )}


      {!readOnly && showBotOverride && onQuestionOverrideChange && (
        <Dialog open={isBotOverrideOpen} onOpenChange={setIsBotOverrideOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Bot className="h-5 w-5" />
                Bot Behavior for {labels.question} {index + 1}
              </DialogTitle>
              <DialogDescription>
                Customize how the AI bot interacts with students for this
                specific question. Leave disabled to use the assignment-level
                settings.
              </DialogDescription>
            </DialogHeader>
            <QuestionPromptOverrideEditor
              override={questionOverride}
              onChange={(override) =>
                onQuestionOverrideChange(question.id, override)
              }
              defaultSystemPrompt={defaultSystemPrompt}
              defaultConversationStart={defaultConversationStart}
              disabled={disabled}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
