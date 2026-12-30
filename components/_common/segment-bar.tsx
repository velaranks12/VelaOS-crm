import {
  STATUS_FILL,
  STATUS_LABELS,
  scoreStatus,
  type Status,
} from "@/lib/status";
import { cn } from "@/lib/utils";

type SegmentBarProps = {
  label: string;
  percent: number;
  segments?: number;
  status?: Status;
  className?: string;
  segmentClassName?: string;
  trackClassName?: string;
};

export default function SegmentBar({
  label,
  percent,
  segments = 17,
  status = scoreStatus(percent),
  className,
  segmentClassName,
  trackClassName = "bg-track",
}: SegmentBarProps) {
  const filled = Math.round((percent / 100) * segments);

  return (
    <span
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={
        status === "neutral"
          ? `${percent}%`
          : `${percent}%, ${STATUS_LABELS[status]}`
      }
      className={cn(
        "flex h-[14px] items-center gap-[2px] overflow-hidden rounded-[2px] bg-white/8 px-[2px]",
        className,
      )}
    >
      {Array.from({ length: segments }, (_, index) => (
        <span
          key={index}
          className={cn(
            "h-[10px] min-w-px flex-1 rounded-[1px]",
            segmentClassName,
            index < filled ? STATUS_FILL[status] : trackClassName,
          )}
        />
      ))}
    </span>
  );
}
