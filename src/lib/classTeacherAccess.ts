import type { ClassTeacherRole } from "@/types/class";

export type ClassAccessRole = ClassTeacherRole | "super_admin";

export function canConfigureClassSettings(role: ClassAccessRole | null): boolean {
  return hasFullClassControl(role) || role === "admin";
}

export function hasFullClassControl(role: ClassAccessRole | null): boolean {
  return role === "super_admin" || role === "owner" || role === "co-owner";
}

export function canManageClassRoster(role: ClassAccessRole | null): boolean {
  return canConfigureClassSettings(role);
}

export function canPromoteCoOwner(role: ClassAccessRole | null): boolean {
  return hasFullClassControl(role);
}
