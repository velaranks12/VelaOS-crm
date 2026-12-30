import Tag from "@/components/_ui/tag";
import { STATUS_LABELS, type Status } from "@/lib/status";
import { cn } from "@/lib/utils";

const SHAPE: Record<Status, string> = {
  good: "rounded-full bg-status-good",
  warning: "rotate-45 rounded-[1px] bg-status-warning",
  critical: "rounded-[1px] bg-status-critical",
  neutral: "rounded-full border border-status-neutral",
};

export function StatusDot({
  status,
  className,
}: {
  status: Status;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn("size-2 shrink-0", SHAPE[status], className)}
    />
  );
}

export default function StatusTag({
  status,
  children,
}: {
  status: Status;
  children?: React.ReactNode;
}) {
  return (
    <Tag tone={status} className="gap-1.5">
      <StatusDot status={status} />
      {children ?? STATUS_LABELS[status]}
    </Tag>
  );
}
