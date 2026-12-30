import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import type { Status } from "@/lib/status";
import { cn } from "@/lib/utils";

export const tagVariants = cva(
  "inline-flex h-[22px] shrink-0 items-center justify-center whitespace-nowrap rounded-full border text-[14px] leading-none",
  {
    variants: {
      tone: {
        good: "border-status-good-line bg-status-good-surface text-status-good-text",
        warning:
          "border-status-warning-line bg-status-warning-surface text-status-warning-text",
        critical:
          "border-status-critical-line bg-status-critical-surface text-status-critical-text",
        neutral:
          "border-status-neutral-line bg-status-neutral-surface text-status-neutral-text",
      } satisfies Record<Status, string>,
      size: {
        md: "px-2",
        sm: "px-1.5",
      },
    },
    defaultVariants: {
      tone: "neutral",
      size: "md",
    },
  },
);

type TagProps = ComponentProps<"span"> & VariantProps<typeof tagVariants>;

export default function Tag({ tone, size, className, ...props }: TagProps) {
  return (
    <span className={cn(tagVariants({ tone, size }), className)} {...props} />
  );
}
