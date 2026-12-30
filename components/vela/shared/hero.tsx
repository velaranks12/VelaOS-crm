import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type Figure = { label: string; value: string; note?: string };

type HeroProps = {
  title: string;
  summary: string;
  figures?: Figure[];
  actions?: ReactNode;
  orb?: ReactNode;
  back?: ReactNode;
};

export default function Hero({
  title,
  summary,
  figures = [],
  actions,
  orb,
  back,
}: HeroProps) {
  return (
    <header
      data-look="dark"
      className="hero-ground text-foreground relative overflow-hidden rounded-2xl"
    >
      <div
        aria-hidden
        className="hero-glow pointer-events-none absolute inset-0"
      />
      <div className="relative grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-6 gap-y-5 p-5 sm:p-7">
        <div
          className={cn(
            "flex min-w-0 flex-col gap-2 self-start",
            orb ? "max-lg:col-span-2" : "col-span-2",
          )}
        >
          {back}
          <h1>{title}</h1>
          <p className="summary-style max-w-[36em] text-white">{summary}</p>
        </div>
        {orb && (
          <div className="col-start-2 row-start-2 flex justify-end lg:row-span-2 lg:row-start-1 lg:self-center">
            {orb}
          </div>
        )}
        {(figures.length > 0 || actions) && (
          <div
            className={cn(
              "col-start-1 row-start-2 flex min-w-0 flex-col gap-5 self-center",
              !orb &&
                "col-span-2 lg:flex-row lg:items-end lg:justify-between lg:gap-10",
            )}
          >
            {figures.length > 0 && (
              <dl className="flex flex-wrap gap-x-9 gap-y-4">
                {figures.map((figure) => (
                  <div key={figure.label} className="flex flex-col gap-1.5">
                    <dt className="caption-style text-white/90">
                      {figure.label}
                    </dt>
                    <dd className="text-[24px] leading-none font-bold tracking-[-0.02em]">
                      {figure.value}
                    </dd>
                    {figure.note && (
                      <dd className="caption-style text-white/90">
                        {figure.note}
                      </dd>
                    )}
                  </div>
                ))}
              </dl>
            )}
            {actions && (
              <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
