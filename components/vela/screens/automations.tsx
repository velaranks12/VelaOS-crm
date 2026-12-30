"use client";

import { useState } from "react";
import Button from "@/components/_ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/_ui/sheet";
import type { Automation } from "@/data/vela";
import { listWords, minutesLabel, plural } from "@/lib/vela/format";
import type { Status } from "@/lib/status";
import { pauseAutomation, runAutomation, useVela } from "@/stores/vela-store";
import XIcon from "@/public/assets/images/companies/detail/x.svg";
import DataTable, { RowName, type Column } from "../shared/data-table";
import Panel from "../shared/panel";
import Screen from "../shared/screen";
import StatusTag from "../shared/status-tag";

const STATE: Record<Automation["state"], Status> = {
  Running: "good",
  Failed: "critical",
  Paused: "neutral",
};

function lastRun(item: Automation) {
  return item.minutesAgo === 0
    ? "Just now"
    : `${minutesLabel(item.minutesAgo)} ago`;
}

export default function Automations() {
  const automations = useVela((state) => state.data.automations);
  const [openId, setOpenId] = useState<string | null>(null);
  const open = automations.find((item) => item.id === openId);
  const failed = automations.filter((item) => item.state === "Failed");
  const runs = automations.reduce((sum, item) => sum + item.runs, 0);
  const columns: Column<Automation>[] = [
    {
      key: "name",
      label: "Automation",
      sort: (item) => item.name,
      cell: (item) => (
        <RowName
          name={item.name}
          note={item.error || item.does}
          onOpen={() => setOpenId(item.id)}
        />
      ),
    },
    {
      key: "state",
      label: "Status",
      sort: (item) => item.state,
      cell: (item) => (
        <StatusTag status={STATE[item.state]}>{item.state}</StatusTag>
      ),
    },
    {
      key: "from",
      label: "Comes from",
      hide: "md",
      sort: (item) => item.from,
      cell: (item) => item.from,
    },
    {
      key: "last",
      label: "Last ran",
      hide: "sm",
      sort: (item) => item.minutesAgo,
      cell: lastRun,
    },
    {
      key: "runs",
      label: "Runs this month",
      hide: "md",
      right: true,
      sort: (item) => item.runs,
      cell: (item) => item.runs,
    },
  ];

  return (
    <>
      <Screen
        title="Automations"
        summary={
          failed.length
            ? `${listWords(failed.map((item) => item.name))} stopped. ${failed[0].error}.`
            : "Everything ran when it should."
        }
        figures={[
          {
            label: "Working",
            value: `${automations.length - failed.length} of ${automations.length}`,
          },
          { label: "Runs this month", value: String(runs) },
        ]}
        actions={
          failed.length ? (
            <Button
              variant="primary"
              size="md"
              onClick={() => runAutomation(failed[0].id)}
            >
              Fix login and run again
            </Button>
          ) : undefined
        }
        empty={{
          title: "No automations yet",
          body: "They appear here once Stripe, GoHighLevel or n8n sends the first message.",
        }}
      >
        <Panel
          title="What runs on its own"
          note="Prototype only. Nothing here is connected to your live accounts."
          flush
        >
          <DataTable
            label="Automations"
            rows={automations}
            columns={columns}
            rowKey={(item) => item.id}
            onOpen={(item) => setOpenId(item.id)}
          />
        </Panel>
      </Screen>
      <Sheet open={!!open} onOpenChange={(value) => !value && setOpenId(null)}>
        <SheetContent
          aria-describedby={undefined}
          className="bg-popover sm:max-w-[460px]"
        >
          {open && (
            <>
              <SheetHeader>
                <SheetTitle className="h2-style">{open.name}</SheetTitle>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Close"
                  onClick={() => setOpenId(null)}
                >
                  <XIcon aria-hidden className="size-4" />
                </Button>
              </SheetHeader>
              <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-6 py-5">
                <div className="flex flex-col items-start gap-3">
                  <StatusTag status={STATE[open.state]}>{open.state}</StatusTag>
                  <p>{open.does}.</p>
                  {open.error && (
                    <p className="text-status-critical-text">{open.error}.</p>
                  )}
                </div>
                <dl className="divide-border divide-y">
                  {[
                    ["Comes from", open.from],
                    ["Last ran", lastRun(open)],
                    ["Runs this month", String(open.runs)],
                    ["Failed", plural(open.fails, "time")],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex justify-between gap-4 py-2.5"
                    >
                      <dt className="text-subtle">{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="flex flex-col gap-2">
                  <h3>Test message</h3>
                  <p className="text-subtle">
                    An example of what arrives when this runs.
                  </p>
                  <pre className="border-border bg-muted overflow-x-auto rounded-lg border p-4 font-mono text-[13px] leading-[1.6]">
                    {open.payload}
                  </pre>
                </div>
              </div>
              <div className="border-border flex justify-between gap-2 border-t px-6 py-4">
                <Button
                  variant="ghost"
                  size="md"
                  onClick={() => pauseAutomation(open.id)}
                >
                  {open.state === "Paused" ? "Turn on" : "Pause"}
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => runAutomation(open.id)}
                >
                  {open.state === "Failed" ? "Run again" : "Send a test"}
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
