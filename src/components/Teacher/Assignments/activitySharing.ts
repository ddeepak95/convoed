import { showErrorToast, showSuccessToast } from "@/lib/toast";

export const publicActivityPath = (id: string) => `/activity/${id}`;

export type PublicActivityState = {
  id: string;
  draft: boolean;
  savedPublic: boolean;
};

export function publicLinkNotice({ draft, savedPublic }: PublicActivityState) {
  if (draft) return "Publish this activity with public access enabled to activate the link.";
  if (!savedPublic) return "Save changes to enable public access.";
  return "";
}

export async function copyPublicLink(activity: PublicActivityState) {
  try {
    await navigator.clipboard.writeText(window.location.origin + publicActivityPath(activity.id));
    showSuccessToast(["Public link copied.", publicLinkNotice(activity)].filter(Boolean).join(" "));
  } catch {
    showErrorToast("Couldn’t copy the public link. Copy it manually from activity settings.");
  }
}
