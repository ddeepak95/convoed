"use client";

import { useSWRConfig } from "swr";
import { useState } from "react";
import { Class, ClassLanguageConfig } from "@/types/class";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import ClassLearnerContextField from "../ClassLearnerContextField";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { InfoTooltip } from "@/components/ui/info-tooltip";
import { supportedLanguages } from "@/utils/supportedLanguages";
import { updateClass } from "@/lib/queries/classes";
import { useAuth } from "@/contexts/AuthContext";

interface GeneralSettingsSectionProps {
  classData: Class;
  isOwner: boolean;
  onUpdated: () => void;
}

export default function GeneralSettingsSection({
  classData,
  isOwner,
  onUpdated,
}: GeneralSettingsSectionProps) {
  const { mutate } = useSWRConfig();
  const { user } = useAuth();
  const [learnerContext, setLearnerContext] = useState(classData.learner_context ?? "");
  const [className, setClassName] = useState(classData.name);
  const [preferredLanguage, setPreferredLanguage] = useState(
    classData.preferred_language || "en"
  );

  const initialLangConfig = classData.language_config ?? {};
  const [lockPrimaryLanguage, setLockPrimaryLanguage] = useState(
    initialLangConfig.lockPrimaryLanguage ?? false
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const currentLangConfig: ClassLanguageConfig = {
    lockPrimaryLanguage,
  };

  const savedLangConfig: ClassLanguageConfig = {
    lockPrimaryLanguage: initialLangConfig.lockPrimaryLanguage ?? false,
  };

  const hasChanges =
    learnerContext.trim() !== (classData.learner_context ?? "") ||
    className !== classData.name ||
    preferredLanguage !== (classData.preferred_language || "en") ||
    JSON.stringify(currentLangConfig) !== JSON.stringify(savedLangConfig);

  const handleSave = async () => {
    if (!user || !isOwner) return;

    if (!className.trim()) {
      setError("Class name is required");
      return;
    }

    if (className.trim().length < 2) {
      setError("Class name must be at least 2 characters");
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const updated = await updateClass(classData.id, {
        name: className.trim(),
        learner_context: learnerContext.trim() || null,
        preferred_language: preferredLanguage,
        language_config: currentLangConfig,
      });
      await mutate(["class", classData.class_id], updated, { revalidate: false });
      void mutate(["classesByUser", user.id]);
      setSuccess(true);
      onUpdated();
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error("Error updating class:", err);
      setError("Failed to update class. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>General</CardTitle>
        <CardDescription>
          Basic class information and the default language applied to new
          assignments.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isOwner && (
          <div className="rounded-md border p-3 text-sm text-muted-foreground">
            Only the class owner can edit class details.
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="className">Class Name</Label>
          <Input
            id="className"
            placeholder="e.g., Math 101"
            value={className}
            onChange={(e) => setClassName(e.target.value)}
            disabled={!isOwner || saving}
          />
        </div>

        <ClassLearnerContextField
          compact
          value={learnerContext}
          onChange={setLearnerContext}
          disabled={!isOwner || saving}
        />

        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            <Label htmlFor="preferredLanguage">Primary Language</Label>
            <InfoTooltip text="New activities start in this language. Teachers can choose another language unless you lock it." />
          </div>
          <Select
            value={preferredLanguage}
            onValueChange={setPreferredLanguage}
            disabled={!isOwner || saving}
          >
            <SelectTrigger id="preferredLanguage">
              <SelectValue placeholder="Select a language" />
            </SelectTrigger>
            <SelectContent>
              {supportedLanguages.map((lang) => (
                <SelectItem key={lang.code} value={lang.code}>
                  {lang.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex items-center space-x-2 pt-1">
            <Checkbox
              id="lock-primary-language"
              checked={lockPrimaryLanguage}
              onCheckedChange={(checked) =>
                setLockPrimaryLanguage(checked === true)
              }
              disabled={!isOwner || saving}
            />
            <div className="flex items-center gap-1.5">
              <Label
                htmlFor="lock-primary-language"
                className="text-sm font-medium leading-none cursor-pointer"
              >
                Lock primary language for students
              </Label>
              <InfoTooltip text="Hide language settings in the activity editor and prevent students from changing the language. Existing activities use the class language the next time they are saved." />
            </div>
          </div>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}
        {success && (
          <p className="text-sm text-green-600">Class updated successfully.</p>
        )}

        {isOwner && (
          <div className="flex justify-end">
            <Button
              type="button"
              onClick={handleSave}
              disabled={saving || !hasChanges}
            >
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
