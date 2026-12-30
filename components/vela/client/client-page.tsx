"use client";

import Button from "@/components/_ui/button";
import { Checkbox } from "@/components/_ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/_ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/_ui/tabs";
import type { Client } from "@/data/vela";
import { go } from "@/hooks/use-route";
import { canOpen, canSeeClientMoney } from "@/lib/vela/access";
import { clientDraft } from "@/lib/vela/drafts";
import { agoLabel, dueLabel, money, plural } from "@/lib/vela/format";
import {
  BASELINE_HOURS,
  baselineMissing,
  callTrend,
  clientHealth,
  needsFlag,
  reportLocked,
} from "@/lib/vela/rules";
import { STATUS_LABELS } from "@/lib/status";
import {
  paymentReceived,
  savePlan,
  setViewer,
  toggleStep,
  useVela,
} from "@/stores/vela-store";
import LineChart from "../shared/line-chart";
import MapGrid, { MapLegend } from "../shared/map-grid";
import MessageDraft from "../shared/message-draft";
import Orb from "../shared/orb";
import Panel from "../shared/panel";
import PersonChip from "../shared/person";
import { KeywordList, monthNames } from "../shared/report-view";
import Screen from "../shared/screen";
import StatusTag, { StatusDot } from "../shared/status-tag";
import BaselineForm from "./baseline-form";
import PlanForm from "./plan-form";

function summary(client: Client) {
  const last = client.months[client.months.length - 1];
  if (baselineMissing(client)) {
    return `Paid ${client.hoursSincePaid} hours ago and we still have no record of where they started.`;
  }
  if (!last)
    return "Brand new. Finish the checklist and save their starting point.";
  const start = client.baseline?.calls;
  const trend = callTrend(client);
  const lead = start
    ? `Calls went from ${start} to ${last.calls} a month since day one.`
    : `${last.calls} calls last month.`;
  if (trend === "dropping") return `${lead} The last few weeks are falling.`;
  if (trend === "flat") return `${lead} The last 8 weeks have been flat.`;
  return `${lead} Still climbing.`;
}

function Overview({ client }: { client: Client }) {
  const data = useVela((state) => state.data);
  const { role, personId } = useVela((state) => state.viewer);
  const health = clientHealth(client);
  const trend = callTrend(client);
  const tasks = data.tasks.filter(
    (task) => task.clientId === client.id && task.status !== "Done",
  );
  const sender =
    data.people.find((person) => person.id === personId)?.name ?? "Your team";
  const manages = role !== "delivery";

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-5">
        {needsFlag(client) && manages && (
          <Panel
            title={
              trend === "dropping" ? "Calls are falling" : "Growth has stopped"
            }
            note={
              client.flagPlan
                ? "The client can see this plan in their portal."
                : "This flag stays up until there is a plan. The client will see what you write."
            }
            action={
              <StatusTag
                status={
                  client.flagPlan
                    ? "good"
                    : trend === "dropping"
                      ? "critical"
                      : "warning"
                }
              >
                {client.flagPlan ? "Plan in place" : "Plan needed"}
              </StatusTag>
            }
          >
            <PlanForm
              id="flag-plan"
              label="What is happening, and what are we doing about it?"
              hint="Plain words. No blame, no jargon."
              starter={
                trend === "dropping"
                  ? "Calls dipped because one of your main searches slipped. We are rewriting that page this week, adding new job photos, and checking your quote form every morning until calls are back up."
                  : "Calls have held steady for eight weeks. This month we are opening one new service page and asking your last 20 customers for a review to get things moving again."
              }
              saved={client.flagPlan}
              cta={client.flagPlan ? "Update plan" : "Save plan"}
              onSave={(text) => savePlan(client.id, text)}
            />
          </Panel>
        )}
        <Panel title="Calls each month">
          {client.months.length ? (
            <LineChart
              name="Calls"
              values={client.months.map((month) => month.calls)}
              labels={monthNames(client, client.months.length)}
              startLine={
                client.baseline
                  ? { value: client.baseline.calls, label: "Started at" }
                  : undefined
              }
            />
          ) : (
            <p className="text-subtle">
              The first month of numbers shows here once tracking is on.
            </p>
          )}
        </Panel>
        {manages && (
          <Panel title="Message to send" note={`To ${client.contact}`}>
            <MessageDraft
              key={client.flagPlan}
              label={`Message to ${client.contact}`}
              draft={clientDraft(client, sender)}
            />
          </Panel>
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-5">
        <Panel
          title="Why this score"
          note={`Starts at 100. ${STATUS_LABELS[health.status]} at ${health.score}.`}
        >
          {health.reasons.length ? (
            <ul className="divide-border divide-y">
              {health.reasons.map((reason) => (
                <li
                  key={reason.text}
                  className="flex justify-between gap-4 py-2.5 first:pt-0 last:pb-0"
                >
                  <span>{reason.text}</span>
                  <span className="text-subtle tabular-nums">
                    minus {-reason.points}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-subtle">Nothing is pulling it down.</p>
          )}
          {client.paymentDaysLate > 0 && canSeeClientMoney(role) && (
            <Button
              variant="secondary"
              className="mt-4"
              onClick={() => paymentReceived(client.id)}
            >
              Mark payment as received
            </Button>
          )}
        </Panel>
        <Panel title="Details">
          <dl className="divide-border divide-y">
            {[
              ["Contact", client.contact],
              ["Phase", client.phase],
              ["With us for", plural(client.startedDaysAgo, "day")],
              ...(canSeeClientMoney(role)
                ? [["Pays", `${money(client.monthly)} a month`]]
                : []),
              ["Usually replies in", plural(client.usualReplyHours, "hour")],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between gap-4 py-2.5 first:pt-0 last:pb-0"
              >
                <dt className="text-subtle">{label}</dt>
                <dd className="text-right">{value}</dd>
              </div>
            ))}
          </dl>
        </Panel>
        <Panel title="Open work" flush>
          {tasks.length ? (
            <ul className="divide-border divide-y">
              {tasks.map((task) => (
                <li key={task.id} className="flex flex-col gap-1 px-5 py-3">
                  <span>{task.title}</span>
                  <span className="caption-style text-subtle">
                    {dueLabel(task.dueIn)},{" "}
                    {
                      data.people.find((person) => person.id === task.ownerId)
                        ?.name
                    }
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-subtle px-5 pb-5">Nothing open right now.</p>
          )}
        </Panel>
        {client.wins.length > 0 && (
          <Panel title="Wins" flush>
            <ul className="divide-border divide-y">
              {client.wins.map((win) => (
                <li key={win.text} className="flex flex-col gap-1 px-5 py-3">
                  <span>{win.text}</span>
                  <span className="caption-style text-subtle">
                    {agoLabel(win.daysAgo)}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </div>
    </div>
  );
}

function Growth({ client }: { client: Client }) {
  const base = client.baseline;
  const last = client.months[client.months.length - 1];
  if (!base) {
    return (
      <Panel>
        <p className="text-subtle">
          Save the starting point first. Then this page shows what changed.
        </p>
      </Panel>
    );
  }
  const rows = [
    ["Calls a month", base.calls, last?.calls ?? base.calls],
    ["Google profile views", base.views, last?.views ?? base.views],
    ["Google reviews", base.reviews, last?.reviews ?? base.reviews],
    ["Star rating", base.rating, client.rating],
    ["Times AI answers named them", base.aiMentions, client.aiMentions],
  ] as const;
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel
        title="Google Maps, then and now"
        note="25 spots around their service area"
        className="lg:col-span-2"
      >
        <div className="flex flex-col gap-5">
          <div className="flex max-w-3xl flex-col gap-8 sm:flex-row">
            <MapGrid title="When we started" grid={base.grid} />
            <MapGrid title="Now" grid={client.grid} />
          </div>
          <MapLegend />
        </div>
      </Panel>
      <Panel
        title="The numbers"
        note={`Saved ${agoLabel(base.capturedDaysAgo).toLowerCase()}`}
        flush
      >
        <Table aria-label="Starting point compared with now">
          <TableHeader>
            <TableRow>
              <TableHead className="pl-5">What we track</TableHead>
              <TableHead className="text-right">Start</TableHead>
              <TableHead className="pr-5 text-right">Now</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(([label, start, now]) => (
              <TableRow key={label} className="last:border-b-0">
                <TableCell className="pl-5 whitespace-normal">
                  {label}
                </TableCell>
                <TableCell className="text-subtle text-right tabular-nums">
                  {start.toLocaleString("en-US")}
                </TableCell>
                <TableCell className="pr-5 text-right font-bold tabular-nums">
                  {now.toLocaleString("en-US")}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Panel>
      <Panel title="Searches" note="Position on Google, start to now">
        {client.keywords.length ? (
          <KeywordList client={client} />
        ) : (
          <p className="text-subtle">Searches are picked in the first week.</p>
        )}
      </Panel>
    </div>
  );
}

function SetupTab({ client }: { client: Client }) {
  const done = client.onboarding.filter((step) => step.done).length;
  const missing = baselineMissing(client);
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel
        title="Setup checklist"
        note={`${done} of ${client.onboarding.length} done`}
        flush
      >
        <ul className="divide-border divide-y">
          {client.onboarding.map((step) => (
            <li key={step.id} className="flex items-start gap-3 px-5 py-3.5">
              <Checkbox
                id={`step-${step.id}`}
                className="mt-0.5"
                checked={step.done}
                disabled={step.id === "baseline"}
                onCheckedChange={() => toggleStep(client.id, step.id)}
              />
              <label
                htmlFor={`step-${step.id}`}
                className="flex min-w-0 flex-1 cursor-pointer flex-col gap-1.5"
              >
                <span className={step.done ? "text-subtle line-through" : ""}>
                  {step.label}
                </span>
                {!step.done && (
                  <span className="caption-style text-subtle">
                    <PersonChip id={step.ownerId} />
                    {step.id === "baseline" && ", checks itself off once saved"}
                  </span>
                )}
              </label>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel
        title="Starting point"
        note="The before in every before and after"
        action={
          client.baseline ? (
            <StatusTag status="good">Saved</StatusTag>
          ) : (
            <StatusTag status={missing ? "critical" : "warning"}>
              {missing
                ? `${client.hoursSincePaid - BASELINE_HOURS} hours late`
                : `${BASELINE_HOURS - client.hoursSincePaid} hours left`}
            </StatusTag>
          )
        }
      >
        {client.baseline ? (
          <p>
            Saved {agoLabel(client.baseline.capturedDaysAgo).toLowerCase()} with{" "}
            {client.baseline.calls} calls, {client.baseline.reviews} reviews and
            25 Google Maps spots. It cannot be changed, so the report stays
            honest.
          </p>
        ) : (
          <BaselineForm client={client} />
        )}
      </Panel>
    </div>
  );
}

export default function ClientPage({
  client,
  tab,
}: {
  client: Client;
  tab: string;
}) {
  const role = useVela((state) => state.viewer.role);
  const health = clientHealth(client);
  const start = tab === "start" || tab === "setup" ? "setup" : "overview";
  return (
    <Screen
      title={client.company}
      summary={summary(client)}
      back={
        <Button
          variant="link"
          size="none"
          className="self-start text-[13px] text-white"
          onClick={() => go("clients")}
        >
          All clients
        </Button>
      }
      orb={
        <Orb
          percent={health.score}
          value={String(health.score)}
          caption="health"
          label={`${client.company} health`}
          className="size-28 lg:size-36"
        />
      }
      actions={
        <>
          <span className="flex h-10 items-center gap-2 pr-2 font-semibold">
            <StatusDot status={health.status} />
            {STATUS_LABELS[health.status]}
          </span>
          {canOpen(role, "portal") && (
            <Button
              variant="subtle"
              size="md"
              onClick={() => {
                setViewer({ clientId: client.id });
                go("portal");
              }}
            >
              See their portal
            </Button>
          )}
          {canOpen(role, "reports") && client.months.length > 0 && (
            <Button
              variant="subtle"
              size="md"
              onClick={() => go(`report-${client.id}`)}
            >
              {client.reportPublished
                ? "Open report"
                : reportLocked(client)
                  ? "Report needs a note"
                  : "Report is ready"}
            </Button>
          )}
        </>
      }
      empty={{
        title: "Nothing here yet",
        body: "Numbers appear after the first week of tracking.",
      }}
    >
      <Tabs defaultValue={start} key={start} className="gap-5">
        <TabsList className="border-border border-b">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="growth">Growth</TabsTrigger>
          <TabsTrigger value="setup">Setup</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <Overview client={client} />
        </TabsContent>
        <TabsContent value="growth">
          <Growth client={client} />
        </TabsContent>
        <TabsContent value="setup">
          <SetupTab client={client} />
        </TabsContent>
      </Tabs>
    </Screen>
  );
}
