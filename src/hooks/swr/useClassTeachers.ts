import useSWR, { mutate } from "swr";
import {
  ClassTeacherWithUserInfo,
  getMyClassTeacherRole,
  listClassTeachers,
} from "@/lib/queries/classTeachers";
import type { ClassAccessRole } from "@/lib/classTeacherAccess";

/**
 * Invalidate every cached class-teachers query (call after add/remove).
 */
export function invalidateClassTeachersCache() {
  return mutate(
    (key) =>
      Array.isArray(key) &&
      typeof key[0] === "string" &&
      (key[0] === "classTeachers" ||
        key[0] === "myClassTeacherRole")
  );
}

/**
 * Fetch all teachers for a class (including primary owner as a row).
 */
export function useClassTeachers(classDbId: string | null) {
  return useSWR<ClassTeacherWithUserInfo[]>(
    classDbId ? ["classTeachers", classDbId] : null,
    () => listClassTeachers(classDbId!)
  );
}

/**
 * Effective teaching role, including platform access without roster membership.
 */
export function useMyClassTeacherRole(
  classDbId: string | null,
  teacherId: string | null
) {
  return useSWR<ClassAccessRole | null>(
    classDbId && teacherId ? ["myClassTeacherRole", classDbId, teacherId] : null,
    () => getMyClassTeacherRole(classDbId!)
  );
}
