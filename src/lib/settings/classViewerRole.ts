import type { SupabaseClient } from "@supabase/supabase-js";

import type { ViewerRole } from "./capabilities";

export interface ClassSettingsViewerContext {
  viewerRole: ViewerRole;
  institutionId: string;
}

/**
 * Resolves platform / institution / class-teacher role for settings and
 * class-admin UI. Class authorization is driven by `class_teachers.role`.
 */
export async function resolveClassSettingsViewer(
  supabase: SupabaseClient,
  userId: string,
  // Only pass a row selected by the server with this signed-in client.
  classOrId: string | { id: string; institution_id: string | null }
): Promise<ClassSettingsViewerContext> {
  let classRow;
  if (typeof classOrId === "string") {
    const { data, error } = await supabase
      .from("classes")
      .select("id, institution_id")
      .eq("id", classOrId)
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("Class not found");
    classRow = data;
  } else {
    classRow = classOrId;
  }
  const institutionId = classRow.institution_id ?? "";

  const [superRes, memberRes, teacherRes] = await Promise.all([
    supabase
      .from("platform_super_admins")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle(),
    institutionId
      ? supabase
          .from("institution_members")
          .select("user_id")
          .eq("institution_id", institutionId)
          .eq("user_id", userId)
          .eq("role", "admin")
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    supabase
      .from("class_teachers")
      .select("role")
      .eq("class_id", classRow.id)
      .eq("teacher_id", userId)
      .maybeSingle(),
  ]);

  if (!superRes.error && superRes.data) {
    return { viewerRole: "super_admin", institutionId };
  }
  if (!memberRes.error && memberRes.data) {
    return { viewerRole: "institution_admin", institutionId };
  }

  if (teacherRes.error) throw teacherRes.error;
  const role = teacherRes.data?.role as string | undefined;
  if (role === "owner") {
    return { viewerRole: "class_owner", institutionId };
  }
  if (role === "co-owner") {
    return { viewerRole: "class_teacher_co_owner", institutionId };
  }
  if (role === "admin") {
    return { viewerRole: "class_teacher_admin", institutionId };
  }
  if (role === "co-teacher") {
    return { viewerRole: "class_co_teacher", institutionId };
  }

  return { viewerRole: "viewer", institutionId };
}
