import { InlineReads } from "@/providers/InlineReads";
import PageLayout from "@/components/PageLayout";
import RouteLoading from "@/components/RouteLoading";

export default function ClassLoading() {
  return (
    <InlineReads>
      <PageLayout><RouteLoading /></PageLayout>
    </InlineReads>
  );
}
