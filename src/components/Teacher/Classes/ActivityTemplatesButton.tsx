import Link from "@/components/TrackedLink";
import { LayoutTemplate } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ActivityTemplatesButton({ href, warmOnIdle }: { href: string; warmOnIdle?: boolean }) {
  return (
    <Button variant="outline" className="gap-2" asChild>
      <Link href={href} warmOnIdle={warmOnIdle}>
        <LayoutTemplate className="h-4 w-4" />
        Activity Templates
      </Link>
    </Button>
  );
}
