import Link from "next/link";
import { LayoutTemplate } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ActivityTemplatesButton({ href }: { href: string }) {
  return (
    <Button variant="outline" className="gap-2" asChild>
      <Link href={href}>
        <LayoutTemplate className="h-4 w-4" />
        Activity Templates
      </Link>
    </Button>
  );
}
