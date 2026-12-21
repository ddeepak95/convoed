import type { ReactNode } from "react";
import { InfoTooltip } from "./info-tooltip";
import { cn } from "@/lib/utils";

type DisplayProps = { className?: string };

export function DisplayField({
  label, tooltip, children, className, inline = false,
}: DisplayProps & { label: string; tooltip?: string; children: ReactNode; inline?: boolean }) {
  return (
    <dl className={cn(
      "min-w-0 text-sm",
      inline ? "flex flex-wrap items-center justify-between gap-x-5 gap-y-1.5" : "space-y-2",
      className,
    )}>
      <dt className="flex min-w-0 items-center gap-1.5 font-medium text-foreground/80">
        {label}
        {tooltip && <InfoTooltip text={tooltip} ariaLabel={`About ${label}`} />}
      </dt>
      <dd className="min-w-0 [overflow-wrap:anywhere]">{children}</dd>
    </dl>
  );
}

type TextProps = DisplayProps & {
  value: string | number | null | undefined;
  emptyText?: string;
};

export function DisplayText({ value, emptyText = "Not set", className }: TextProps) {
  const empty = value == null || (typeof value === "string" && !value.trim());
  return (
    <span className={cn("whitespace-pre-wrap [overflow-wrap:anywhere]", empty && "text-muted-foreground", className)}>
      {empty ? emptyText : value}
    </span>
  );
}

export function DisplayBoolean({
  value, trueLabel = "Enabled", falseLabel = "Disabled", className,
}: DisplayProps & { value: boolean | null | undefined; trueLabel?: string; falseLabel?: string }) {
  if (value == null) return <DisplayText value={null} className={className} />;
  return (
    <span className={cn(
      "inline-block rounded-full px-2 py-0.5 text-xs font-medium",
      value
        ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
        : "bg-muted text-foreground/75",
      className,
    )}>
      {value ? trueLabel : falseLabel}
    </span>
  );
}

export function DisplayList({
  items, emptyText = "None", className,
}: DisplayProps & { items: readonly string[]; emptyText?: string }) {
  if (!items.length) return <DisplayText value={null} emptyText={emptyText} className={className} />;
  return (
    <ul className={cn("flex flex-wrap gap-2 [overflow-wrap:anywhere]", className)}>
      {items.map((item, index) => (
        <li key={index} className="rounded-md bg-muted px-2 py-0.5">{item}</li>
      ))}
    </ul>
  );
}

export function DisplayBlock({ className, ...props }: TextProps) {
  return (
    <div className={cn("rounded-md bg-muted/40 p-3 text-sm leading-relaxed", className)}>
      <DisplayText {...props} />
    </div>
  );
}
