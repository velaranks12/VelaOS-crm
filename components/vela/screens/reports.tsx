"use client";

import Button from "@/components/_ui/button";
import type { Client } from "@/data/vela";
import type { Status } from "@/lib/status";
import { go, useRoute } from "@/hooks/use-route";
import { canPublish } from "@/lib/vela/access";
import { listWords, monthLabel, plural } from "@/lib/vela/format";
import { monthDown, reportLocked } from "@/lib/vela/rules";
import { cn } from "@/lib/utils";
import { publishReport, saveReportNote, useVela } from "@/stores/vela-store";
import LockIcon from "@/public/assets/images/vela/lock.svg";
import PlanForm from "../client/plan-form";
import Panel from "../shared/panel";
import Pick from "../shared/pick";
import ReportView from "../shared/report-view";
import Screen from "../shared/screen";
import StatusTag from "../shared/status-tag";

function state(client: Client): {
  status: Status;
  label: string;
  order: number;
} {
  if (reportLocked(client) && !client.reportPublished) {
    return { status: "critical", label: "Needs a note", order: 0 };
  }
  if (!client.reportPublished) {
    return { status: "warning", label: "Ready to share", order: 1 };
  }
  return { status: "good", label: "Shared", order: 2 };
}

export default function Reports() {
  const route = useRoute();
  const clients = useVela((store) => store.data.clients);
  const role = useVela((store) => store.viewer.role);
  const rows = clients
    .filter((client) => client.months.length)
    .sort((a, b) => state(a).order - state(b).order);
  const current = rows.find((client) => client.id === route?.id) ?? rows[0];
  const locked = rows.filter((client) => state(client).order === 0);
  const ready = rows.filter((client) => state(client).order === 1);
  const month = monthLabel(1, true);

  return (
    <Screen
      title={`${month} reports`}
      summary={
        locked.length
          ? `${listWords(locked.map((client) => client.company))} had a slower month. Explain it before the client sees it.`
          : ready.length
            ? `${plural(ready.length, "report")} ready to share.`
            : "Every client has their report."
      }
      figures={[
        {
          label: "Shared",
          value: `${rows.length - locked.length - ready.length} of ${rows.length}`,
        },
        { label: "Ready", value: String(ready.length) },
        { label: "Need a note", value: String(locked.length) },
      ]}
      isEmpty={!current}
      empty={{
        title: "No reports yet",
        body: "The first report is ready one month after a client starts.",
      }}
    >
      {current && (
        <div className="grid items-start gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
          <Pick
            label="Client"
            value={current.id}
            className="h-11 lg:hidden"
            options={rows.map((client) => ({
              value: client.id,
              label: `${client.company}: ${state(client).label.toLowerCase()}`,
            }))}
            onChange={(id) => go(`report-${id}`)}
          />
          <Panel flush className="hidden lg:block">
            <ul className="divide-border divide-y">
              {rows.map((client) => {
                const info = state(client);
                return (
                  <li key={client.id}>
                    <Button
                      variant="item"
                      size="none"
                      aria-current={
                        client.id === current.id ? "true" : undefined
                      }
                      className={cn(
                        "flex-col items-start gap-2 rounded-none px-5 py-3.5",
                        client.id === current.id && "bg-hover",
                      )}
                      onClick={() => go(`report-${client.id}`)}
                    >
                      <span className="max-w-full truncate font-semibold">
                        {client.company}
                      </span>
                      <StatusTag status={info.status}>{info.label}</StatusTag>
                    </Button>
                  </li>
                );
              })}
            </ul>
          </Panel>
          <div key={current.id} className="flex min-w-0 flex-col gap-5">
            {monthDown(current) && !current.reportPublished && (
              <Panel
                title="This month was slower"
                note={`${current.contact} will never see a down month without a reason and a plan next to it.`}
              >
                <PlanForm
                  id="report-note"
                  label="Explain it in plain words"
                  hint="Say what happened and what you are doing next."
                  starter="Calls were lower this month because one of your main searches slipped a few spots. We have rewritten that page and are adding fresh job photos. We check it every week and will tell you as soon as it moves back up."
                  saved={current.reportNote}
                  cta="Save note"
                  onSave={(text) => saveReportNote(current.id, text)}
                />
              </Panel>
            )}
            <Panel>
              <div className="border-border mb-6 flex flex-wrap items-center justify-between gap-3 border-b pb-5">
                <span className="text-subtle">
                  {current.reportPublished
                    ? `${current.contact} can see this in their portal.`
                    : `Preview. ${current.contact} cannot see this yet.`}
                </span>
                {current.reportPublished ? (
                  <StatusTag status="good">Shared</StatusTag>
                ) : (
                  <Button
                    variant="primary"
                    size="md"
                    disabled={reportLocked(current) || !canPublish(role)}
                    onClick={() => publishReport(current.id)}
                  >
                    {reportLocked(current) && (
                      <LockIcon aria-hidden className="size-4" />
                    )}
                    {canPublish(role)
                      ? "Share with client"
                      : "Operations shares this"}
                  </Button>
                )}
              </div>
              <ReportView client={current} count={current.months.length} />
            </Panel>
          </div>
        </div>
      )}
    </Screen>
  );
}
