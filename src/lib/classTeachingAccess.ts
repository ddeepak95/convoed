import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

/** Use the signed-in user's client so the database resolves the actor. */
export async function hasClassTeachingAccess(db: SupabaseClient, classId: string) {
  const { data, error } = await db.rpc("class_teaching_role", { p_class_id: classId });
  return !error && !!data;
}
