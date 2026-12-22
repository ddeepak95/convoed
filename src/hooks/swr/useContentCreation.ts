import { useClassData } from "./useClasses";
import { useClassGroups } from "./useGroups";

// A group selected on the class page is already in the creation URL.
export function useContentCreation(classId: string, requestedGroup: string | null) {
  const classQuery = useClassData(classId);
  const classDbId = classQuery.data?.id ?? null;
  const groups = useClassGroups(requestedGroup ? null : classDbId);
  return {
    classDbId,
    classGroupId: requestedGroup || groups.data?.[0]?.id || null,
    classLanguage: classQuery.data?.preferred_language ?? "en",
    loadingClass: classQuery.isLoading || groups.isLoading,
    error: classQuery.error || groups.error ? "Failed to load class/groups" : null,
  };
}
