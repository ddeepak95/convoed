"use client";

import { Button } from "@/components/ui/button";
import { useTrackedRouter } from "@/hooks/useTrackedRouter";

export default function ViewClassContentButton({ classId }: { classId: string }) {
  const router = useTrackedRouter();
  return (
    <Button
      variant="outline"
      className="pointer-events-auto"
      onClick={() => router.push(`/teacher/classes/${classId}?tab=content&from=platform`)}
    >
      View Content
    </Button>
  );
}
