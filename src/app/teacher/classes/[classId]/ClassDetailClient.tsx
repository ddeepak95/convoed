"use client";

import { useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { useSWRConfig } from "swr";
import { replaceClassTab } from "@/lib/classNavigation";
import Link from "@/components/TrackedLink";
import PageLayout from "@/components/PageLayout";
import AiConfigMisconfigBanner from "@/components/Settings/AiConfig/AiConfigMisconfigBanner";
import { ArchivedClassBanner } from "@/components/Shared/ArchivedClassBanner";
import { ClassCreditsBanner } from "@/components/Shared/ClassCreditsBanner";
import Content from "@/components/Teacher/Classes/Content";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ActivityTemplatesButton from "@/components/Teacher/Classes/ActivityTemplatesButton";
import { Settings } from "lucide-react";
import { Class } from "@/types/class";
import { useMyClassTeacherRole } from "@/hooks/swr/useClassTeachers";
import { canConfigureClassSettings } from "@/lib/classTeacherAccess";
import { useAuth } from "@/contexts/AuthContext";

const loadStudents = () => import("@/components/Teacher/Classes/Students");
const Students = dynamic(loadStudents, {
  loading: () => <p role="status">Loading students...</p>,
});

interface ClassDetailClientProps {
  classData: Class;
  classId: string;
  /** Content types this class may create (institution default → class override). */
  allowedContentTypes: string[];
  /** Whether the Students → Analytics sub-tab is visible for this class. */
  showAnalyticsTab: boolean;
}

export default function ClassDetailClient({
  classData,
  classId,
  allowedContentTypes,
  showAnalyticsTab,
}: ClassDetailClientProps) {
  const { mutate } = useSWRConfig();
  useEffect(() => {
    void mutate(["class", classId], classData, { revalidate: false });
  }, [classId, classData, mutate]);
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { data: myRole } = useMyClassTeacherRole(classData.id, user?.id ?? null);
  const fromPlatform = myRole === "super_admin" && classData.institution_id &&
    searchParams.get("from") === "platform";
  const showSettingsLink = canConfigureClassSettings(myRole ?? null);

  const lastGroup = useRef<string | null>(null);
  const activeTab = useMemo(() => {
    const t = searchParams.get("tab");
    return t === "students" ? "students" : "content";
  }, [searchParams]);

  // Restore scroll position when navigating back from a content page
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(`scroll_${classId}`);
      if (raw != null) {
        const y = Number(raw);
        sessionStorage.removeItem(`scroll_${classId}`);
        requestAnimationFrame(() => {
          setTimeout(() => window.scrollTo(0, y), 50);
        });
      }
    } catch {}
  }, [classId]);

  return (
    <PageLayout>
      <div>
        <div>
          <div className="mb-4">
            <Button variant="link" asChild className="p-0">
              {fromPlatform ? (
                <Link href={`/platform/institutions/${classData.institution_id}?tab=classes`}>&larr; Back to Institution</Link>
              ) : (
                <Link href="/teacher/classes">&larr; All Classes</Link>
              )}
            </Button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <h1 className="text-3xl font-bold">{classData.name}</h1>
            {myRole && (
              <div className="flex flex-wrap gap-2">
                <ActivityTemplatesButton
                  warmOnIdle
                  href={`/teacher/classes/${classId}/settings/activity-templates`}
                />
                {showSettingsLink && (
                  <Button variant="outline" className="gap-2" asChild>
                    <Link warmOnIdle href={`/teacher/classes/${classId}/settings`}>
                      <Settings className="h-4 w-4" />
                      Settings
                    </Link>
                  </Button>
                )}
              </div>
            )}
          </div>

          {classData.status === "archived" && (
            <div className="mb-6">
              <ArchivedClassBanner />
            </div>
          )}

          {classData.institution_id && (
            <div className="mb-6">
              <AiConfigMisconfigBanner
                classDbId={classData.id}
                institutionId={classData.institution_id}
              />
            </div>
          )}

          <div className="mb-6">
            <ClassCreditsBanner
              classDbId={classData.id}
              settingsHref={`/teacher/classes/${classId}/settings?settingsTab=ai`}
            />
          </div>

          <Tabs
            value={activeTab}
            onValueChange={(v) => {
              const nextTab = v === "students" ? "students" : "content";
              if (nextTab === "students") lastGroup.current = searchParams.get("groupId");
              replaceClassTab(nextTab, lastGroup.current);
            }}
            className="w-full overflow-visible"
          >
            <TabsList className="h-auto w-full justify-start rounded-none border-b border-[var(--class-underline-tab-rule)] bg-transparent p-0">
              <TabsTrigger
                value="content"
                className="rounded-none border-b-2 border-transparent px-6 py-3 text-base font-medium data-[state=active]:!border-[var(--class-underline-tab-active-accent)] data-[state=active]:!bg-transparent data-[state=active]:!shadow-none"
              >
                Content
              </TabsTrigger>
              <TabsTrigger
                value="students"
                onMouseEnter={() => void loadStudents().catch(() => {})}
                onFocus={() => void loadStudents().catch(() => {})}
                className="rounded-none border-b-2 border-transparent px-6 py-3 text-base font-medium data-[state=active]:!border-[var(--class-underline-tab-active-accent)] data-[state=active]:!bg-transparent data-[state=active]:!shadow-none"
              >
                Students
              </TabsTrigger>
            </TabsList>

            <TabsContent value="content">
              {activeTab === "content" && (
                <Content
                  classData={classData}
                  allowedContentTypes={allowedContentTypes}
                />
              )}
            </TabsContent>

            <TabsContent value="students" className="overflow-visible">
              {activeTab === "students" && (
                <Students
                  classData={classData}
                  showAnalyticsTab={showAnalyticsTab}
                />
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </PageLayout>
  );
}
