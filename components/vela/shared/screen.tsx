"use client";

import type { ReactNode } from "react";
import Button from "@/components/_ui/button";
import { useVela } from "@/stores/vela-store";
import Hero, { type Figure } from "./hero";
import Logo from "./logo";
import Panel from "./panel";

type ScreenProps = {
  title: string;
  summary: string;
  figures?: Figure[];
  actions?: ReactNode;
  orb?: ReactNode;
  back?: ReactNode;
  empty: { title: string; body: string; action?: ReactNode };
  isEmpty?: boolean;
  children: ReactNode;
};

export function Skeleton() {
  return (
    <div role="status" className="flex flex-col gap-5">
      <span className="sr-only">Loading</span>
      <div className="bg-muted h-44 animate-pulse rounded-2xl" />
      <div className="panel-ground border-border divide-border divide-y rounded-xl border">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="flex h-14 items-center gap-4 px-5">
            <span className="bg-muted size-7 animate-pulse rounded-full" />
            <span className="bg-muted h-3 w-2/5 animate-pulse rounded-full" />
            <span className="bg-muted ml-auto h-3 w-16 animate-pulse rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 px-5 py-14 text-center">
      <Logo className="size-14" />
      <h2>{title}</h2>
      <p className="text-subtle max-w-[30em]">{body}</p>
      {action}
    </div>
  );
}

export default function Screen({
  title,
  summary,
  figures,
  actions,
  orb,
  back,
  empty,
  isEmpty,
  children,
}: ScreenProps) {
  const preview = useVela((state) => state.preview);

  if (preview === "loading") return <Skeleton />;

  if (preview === "error") {
    return (
      <Panel>
        <div role="alert">
          <EmptyState
            title={`${title} did not load`}
            body="The connection dropped before everything arrived. Your work is saved. Try again, and if it keeps happening tell your operations lead."
            action={
              <Button
                variant="primary"
                size="md"
                onClick={() => useVela.setState({ preview: "ready" })}
              >
                Try again
              </Button>
            }
          />
        </div>
      </Panel>
    );
  }

  if (preview === "empty" || isEmpty) {
    return (
      <Panel>
        <EmptyState {...empty} />
      </Panel>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <Hero
        title={title}
        summary={summary}
        figures={figures}
        actions={actions}
        orb={orb}
        back={back}
      />
      {children}
    </div>
  );
}
