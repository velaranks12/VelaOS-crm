import { STATUS_LABELS, type Status } from "@/lib/status";
import { cn } from "@/lib/utils";

type MeterProps = {
  label: string;
  percent: number;
  status?: Status;
  className?: string;
};

const FILL: Record<Status, string> = {
  good: "fill-status-good",
  warning: "fill-status-warning",
  critical: "fill-status-critical",
  neutral: "fill-series",
};

export default function Meter({
  label,
  percent,
  status = "neutral",
  className,
}: MeterProps) {
  const width = Math.min(100, Math.max(0, percent));
  return (
    <svg
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(width)}
      aria-valuetext={
        status === "neutral"
          ? `${Math.round(percent)}%`
          : `${Math.round(percent)}%, ${STATUS_LABELS[status]}`
      }
      className={cn("h-2 w-full overflow-hidden rounded-full", className)}
    >
      <rect width="100%" height="100%" className="fill-track" />
      <rect width={`${width}%`} height="100%" rx="4" className={FILL[status]} />
    </svg>
  );
}
