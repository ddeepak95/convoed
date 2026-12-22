"use client";

import { useMemo } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useTrackedRouter } from "@/hooks/useTrackedRouter";
import PageLayout from "@/components/PageLayout";
import BackButton from "@/components/ui/back-button";
import PageTitle from "@/components/Shared/PageTitle";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useContentCreation } from "@/hooks/swr/useContentCreation";
import { createSurvey } from "@/lib/queries/surveys";
import { createContentItem } from "@/lib/queries/contentItems";
import SurveyForm from "@/components/Teacher/Surveys/SurveyForm";

export default function CreateSurveyPage() {
  const params = useParams();
  const router = useTrackedRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const classId = params.classId as string;
  const { classDbId, classGroupId, loadingClass, error } =
    useContentCreation(classId, searchParams.get("groupId"));

  const backToContentHref = useMemo(() => {
    const groupId = searchParams.get("groupId");
    return groupId
      ? `/teacher/classes/${classId}?tab=content&groupId=${groupId}`
      : `/teacher/classes/${classId}?tab=content`;
  }, [classId, searchParams]);

  if (loadingClass) {
    return (
      <PageLayout>
        <div className="text-center">
          <p className="text-muted-foreground">Loading…</p>
        </div>
      </PageLayout>
    );
  }

  if (error || !classDbId || !classGroupId) {
    return (
      <PageLayout>
        <div className="text-center">
          <p className="text-destructive">
            {error || "Class/groups not found"}
          </p>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div>
        <div className="mb-4">
          <BackButton />
        </div>
        <PageTitle title="Create Survey" className="mb-2" />
        <p className="text-muted-foreground mb-8">
          Likert scale and open-ended questions.
        </p>

        <SurveyForm
          onSubmit={async ({ title, description, questions, isDraft }) => {
            if (!user) throw new Error("You must be logged in");

            const survey = await createSurvey(
              {
                class_id: classDbId,
                class_group_id: classGroupId,
                title,
                description,
                questions,
                status: isDraft ? "draft" : "active",
              },
              user.id
            );

            await createContentItem(
              {
                class_id: classDbId,
                class_group_id: classGroupId,
                type: "survey",
                ref_id: survey.id,
                status: isDraft ? "draft" : "active",
              },
              user.id
            );

            router.push(
              `/teacher/classes/${classId}/surveys/${survey.survey_id}`
            );
          }}
        />
        <div className="mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push(backToContentHref)}
          >
            Cancel
          </Button>
        </div>
      </div>
    </PageLayout>
  );
}
