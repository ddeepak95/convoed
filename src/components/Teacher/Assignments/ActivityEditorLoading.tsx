import PageLayout from "@/components/PageLayout";

export default function ActivityEditorLoading() {
  return (
    <PageLayout>
      <div role="status" aria-busy="true" className="mx-auto max-w-4xl space-y-6">
        <p className="text-sm text-muted-foreground">Preparing activity editor…</p>
        <div aria-hidden className="space-y-6 motion-safe:animate-pulse">
          <div className="h-9 w-52 rounded bg-muted" />
          <div className="h-10 border-b bg-muted/40" />
          <div className="h-10 rounded bg-muted" />
          <div className="h-40 rounded-xl border bg-muted/50" />
          <div className="h-24 rounded-xl border bg-muted/50" />
        </div>
      </div>
    </PageLayout>
  );
}
