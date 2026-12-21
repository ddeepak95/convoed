"use client";

import { Checkbox } from "@/components/ui/checkbox";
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
  const primaryLanguageTooltip = isSpeakingPractice
    ? "The language students are learning and will speak during the role-play. Students can change it unless you lock it below."
    : "The main language the AI bot speaks and interacts in with students. Students can change it during the assessment unless you lock it below.";
  const lockLabel = isSpeakingPractice
    ? "Lock learning language for students"
    : "Lock primary language for students";
  const lockTooltip = isSpeakingPractice
    ? "When enabled, students cannot change the learning language during the activity."
    : "When enabled, students cannot change the primary language during the assessment.";

  return (
    <div className="space-y-4 pt-4">
      {/* Primary / Learning Language */}
      <SettingsCard className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5">
            <Label htmlFor="preferredLanguage">{primaryLanguageLabel}</Label>
            <InfoTooltip text={primaryLanguageTooltip} />
          </div>
          <LanguageSelect
            id="preferredLanguage"
            className="w-[220px]"
            value={preferredLanguage}
            onValueChange={setPreferredLanguage}
            placeholder="Select a language"
            disabled={loading}
            readOnly={readOnly}
          />
        </div>

        <div className="flex items-center space-x-2">
          <Checkbox
            id="lockLanguage"
            checked={lockLanguage}
            onCheckedChange={(checked) => setLockLanguage(checked === true)}
            disabled={loading}
          />
          <div className="flex items-center gap-1.5">
            <Label
              htmlFor="lockLanguage"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
            >
              {lockLabel}
            </Label>
            <InfoTooltip text={lockTooltip} />
          </div>
        </div>
      </SettingsCard>
    </div>
  );
}
