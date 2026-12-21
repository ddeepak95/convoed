import "server-only";
import { hasClassTeachingAccess } from "@/lib/classTeachingAccess";
import { createServerSupabaseClient } from "@/lib/supabase-server";

export async function teacherClient(classId: string) {
  const db = await createServerSupabaseClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return null;
  return (await hasClassTeachingAccess(db, classId)) ? { db, user } : null;
}

export async function documentAccess(documentId: string) {
  const db = await createServerSupabaseClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return null;
  const { data: document } = await db.from("class_documents").select("*").eq("id", documentId).maybeSingle();
  if (!document) return null;
  return (await hasClassTeachingAccess(db, document.class_id)) ? { db, user, document } : null;
}
