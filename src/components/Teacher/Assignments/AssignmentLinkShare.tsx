"use client";
import { ContentLinkShare } from "@/components/Shared/ContentLinkShare";
import { publicActivityPath } from "./activitySharing";

export function AssignmentLinkShare({ assignmentId, classId, ...props }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  assignmentId: string;
  classId: string;
  isPublic: boolean;
}) {
  return <ContentLinkShare {...props} publicPath={publicActivityPath(assignmentId)} classroomPath={`/student/classes/${classId}/activity/${assignmentId}`} />;
}
