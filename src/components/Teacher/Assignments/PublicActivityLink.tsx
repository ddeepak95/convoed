"use client";

import { useSyncExternalStore } from "react";
import { Copy, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { showErrorToast } from "@/lib/toast";
import { copyPublicLink, publicActivityPath, publicLinkNotice, type PublicActivityState } from "./activitySharing";

const subscribe = () => () => {};

export function PublicActivityLink({ activity }: { activity: PublicActivityState }) {
  const origin = useSyncExternalStore(subscribe, () => window.location.origin, () => "");
  const url = activity.id && origin ? origin + publicActivityPath(activity.id) : "";
  const notice = publicLinkNotice(activity);

  async function share() {
    try {
      await navigator.share({ title: "Activity", url });
    } catch (error) {
      if ((error as Error).name !== "AbortError") {
        showErrorToast("Couldn’t share the link. Try copying it instead.");
      }
    }
  }

  return (
    <div className="space-y-2">
      {url && (
        <>
          <Label htmlFor="public-activity-url">Public link</Label>
          <div className="flex flex-wrap gap-2">
            <Input id="public-activity-url" readOnly value={url}
              className="min-w-0 basis-full font-mono text-sm sm:flex-1"
              onClick={(event) => event.currentTarget.select()} />
            <Button type="button" variant="outline" onClick={() => copyPublicLink(activity)}>
              <Copy className="size-4" /> Copy
            </Button>
            {typeof navigator.share === "function" && (
              <Button type="button" variant="outline" onClick={share}>
                <Share2 className="size-4" /> Share
              </Button>
            )}
          </div>
        </>
      )}
      {notice && <p className="text-sm text-muted-foreground">{notice}</p>}
    </div>
  );
}
