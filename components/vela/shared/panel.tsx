import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type PanelProps = {
  title?: string;
  note?: ReactNode;
  action?: ReactNode;
  flush?: boolean;
  className?: string;
  children: ReactNode;
};

export default function Panel({
  title,
  note,
  action,
  flush,
  className,
  children,
}: PanelProps) {
  return (
    <section
      aria-label={title}
      className={cn(
        "panel-ground border-border min-w-0 overflow-hidden rounded-xl border",
        className,
      )}
    >
      {title && (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 pt-5">
          <div className="flex min-w-0 flex-col gap-1">
            <h2>{title}</h2>
            {note && <div className="caption-style text-subtle">{note}</div>}
          </div>
          {action}
        </div>
      )}
      <div className={cn(flush ? (title ? "pt-3" : "") : "p-5")}>
        {children}
      </div>
    </section>
  );
}
