"use client";

import { Lock, Unlock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { InfoTooltip } from "@/components/ui/info-tooltip";
import { Label } from "@/components/ui/label";
import { SettingsCard } from "@/components/ui/settings-card";
import { LanguageSelect } from "@/components/Shared/LanguageSelect";
import type { ActivityTypeKind } from "@/lib/activityTypes/types";

interface AssignmentLanguageSectionProps {
  preferredLanguage: string;
  setPreferredLanguage: (lang: string) => void;
  lockLanguage: boolean;
  setLockLanguage: (lock: boolean) => void;
  loading: boolean;
  /** View-mode display: dropdowns skip the dimmed/disabled look (still non-interactive). */
  readOnly?: boolean;
  activityType?: ActivityTypeKind;
}

export function AssignmentLanguageSection({
  preferredLanguage,
  setPreferredLanguage,
  lockLanguage,
  setLockLanguage,
  loading,
  readOnly = false,
  activityType,
}: AssignmentLanguageSectionProps) {
  const isSpeakingPractice = activityType === "speaking_practice";
  const primaryLanguageLabel = isSpeakingPractice ? "Learning Language" : "Primary Language";
  const LockIcon = lockLanguage ? Lock : Unlock;
  const status = lockLanguage
    ? "Students cannot change the language."
    : "Students can change the language.";
  const action = lockLanguage ? "Unlock" : "Lock";

  return (
    <SettingsCard className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-1.5">
        <Label htmlFor="preferredLanguage">{primaryLanguageLabel}</Label>
        <InfoTooltip text={isSpeakingPractice
          ? "The language students practice during the role-play."
          : "The language used for this activity."} />
      </div>
      <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto">
        <LanguageSelect
          id="preferredLanguage"
          className="min-w-0 flex-1 sm:w-[220px] sm:flex-none"
          value={preferredLanguage}
          onValueChange={setPreferredLanguage}
          disabled={loading}
          readOnly={readOnly}
        />
        <TooltipProvider delayDuration={200}>
          <Tooltip>
            <TooltipTrigger asChild>
              {readOnly ? (
                <span tabIndex={0} role="img" aria-label={status} className="p-2">
                  <LockIcon className="size-4" />
                </span>
              ) : (
                <Button
                  type="button"
                  size="icon"
                  variant={lockLanguage ? "secondary" : "outline"}
                  className="shrink-0"
                  aria-label="Lock language for students"
                  aria-pressed={lockLanguage}
                  disabled={loading}
                  onClick={() => setLockLanguage(!lockLanguage)}
                >
                  <LockIcon className="size-4" />
                </Button>
              )}
            </TooltipTrigger>
            <TooltipContent>{status}{!readOnly && ` ${action} the language.`}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </SettingsCard>
  );
}
