"use client";

import { useState } from "react";
import Button from "@/components/_ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/_ui/dropdown-menu";
import Field from "@/components/_ui/field";
import { Textarea } from "@/components/_ui/textarea";
import type { Client, Milestone } from "@/data/vela";
import { go, useRoute } from "@/hooks/use-route";
import { homeView } from "@/lib/vela/access";
import { agoLabel, monthLabel, plural } from "@/lib/vela/format";
import { publishedMonths, topThree } from "@/lib/vela/rules";
import { askQuestion, setViewer, useVela } from "@/stores/vela-store";
import ChevronDownIcon from "@/public/assets/images/_common/chevron-down.svg";
import CheckIcon from "@/public/assets/images/vela/check.svg";
import LockIcon from "@/public/assets/images/vela/lock.svg";
import Hero from "../shared/hero";
import LineChart from "../shared/line-chart";
import Logo from "../shared/logo";
import MapGrid, { MapLegend } from "../shared/map-grid";
import Meter from "../shared/meter";
import Orb from "../shared/orb";
import Panel from "../shared/panel";
import ReportView, { monthNames } from "../shared/report-view";
import { Skeleton } from "../shared/screen";
import LookToggle from "../shell/look-toggle";

function PortalBar({ client }: { client: Client }) {
  const clients = useVela((state) => state.data.clients);
  const role = useVela((state) => state.viewer.role);
  const team = role !== "client";
  return (
    <div className="mx-auto flex max-w-[1040px] items-center gap-3 px-4 pt-4 pb-4 sm:px-6">
      <Logo className="size-9" />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[15px] leading-tight font-bold whitespace-nowrap">
          Vela Ranks
        </span>
        <span className="caption-style text-subtle truncate">
          {client.company}
        </span>
      </span>
      <div className="ml-auto flex items-center gap-1">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost">
              <span>
                Preview<span className="hidden sm:inline"> a client</span>
              </span>
              <ChevronDownIcon aria-hidden className="size-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            {clients.map((item) => (
              <DropdownMenuItem
                key={item.id}
                onSelect={() => {
                  setViewer({ clientId: item.id });
                  go("portal");
                }}
              >
                {item.company}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <LookToggle name="portal" />
        <Button
          variant="secondary"
          onClick={() => {
            if (!team) setViewer({ role: "founder", personId: "adam" });
            go(team ? homeView(role) : "today");
          }}
        >
          <span className="sm:hidden">Team</span>
          <span className="hidden sm:inline">Back to team</span>
        </Button>
      </div>
    </div>
  );
}

function MilestoneRow({ milestone }: { milestone: Milestone }) {
  const open = milestone.unlockedDaysAgo !== null;
  return (
    <li className="flex items-center gap-4 px-5 py-4">
      <span
        className={
          open
            ? "bg-primary text-primary-foreground flex size-9 shrink-0 items-center justify-center rounded-full"
            : "border-line-strong text-subtle flex size-9 shrink-0 items-center justify-center rounded-full border"
        }
      >
        {open ? (
          <CheckIcon aria-hidden className="size-4" />
        ) : (
          <LockIcon aria-hidden className="size-4" />
        )}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3>{milestone.label}</h3>
        <span className="caption-style text-subtle">
          {open
            ? `Reached ${agoLabel(milestone.unlockedDaysAgo ?? 0).toLowerCase()}`
            : milestone.hint}
        </span>
        {!open && milestone.target > 1 && (
          <Meter
            label={milestone.label}
            percent={(milestone.progress / milestone.target) * 100}
            className="mt-1 max-w-72"
          />
        )}
      </div>
      {!open && milestone.target > 1 && (
        <span className="font-semibold whitespace-nowrap">
          {milestone.progress} of {milestone.target}
        </span>
      )}
    </li>
  );
}

function AskForm({ client }: { client: Client }) {
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <Panel
      title="Ask us anything"
      note="A person on your team replies within one working day."
    >
      {sent ? (
        <div className="flex flex-col items-start gap-3">
          <p role="status">Got it. We will reply within one working day.</p>
          <Button variant="secondary" onClick={() => setSent(false)}>
            Ask something else
          </Button>
        </div>
      ) : (
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (!text.trim()) return;
            askQuestion(client.id, text.trim());
            setText("");
            setSent(true);
          }}
        >
          <Field label="Your question" htmlFor="portal-question">
            <Textarea
              id="portal-question"
              rows={3}
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
          </Field>
          <Button
            variant="primary"
            size="md"
            type="submit"
            className="self-start"
            disabled={!text.trim()}
          >
            Send question
          </Button>
        </form>
      )}
    </Panel>
  );
}

function SetupList({ client }: { client: Client }) {
  const labels: Record<string, string> = {
    leadsie: "Connect your Google and Facebook accounts",
    welcome: "Read your welcome message",
    access: "Share your website login",
    baseline: "We save where you are today",
    handoff: "We write down what we promised you",
    automations: "We turn on call and text tracking",
    kickoff: "Meet your team on the kickoff call",
  };
  const done = client.onboarding.filter((step) => step.done).length;
  return (
    <Panel
      title="Getting you set up"
      note={`${done} of ${client.onboarding.length} steps done`}
      flush
    >
      <ol className="divide-border divide-y">
        {client.onboarding.map((step) => (
          <li key={step.id} className="flex items-center gap-3 px-5 py-3">
            {step.done ? (
              <CheckIcon aria-hidden className="text-status-good size-4" />
            ) : (
              <span
                aria-hidden
                className="border-line-strong size-4 rounded-full border"
              />
            )}
            <span className="flex-1">{labels[step.id]}</span>
            <span className="caption-style text-subtle">
              {step.done ? "Done" : "Coming up"}
            </span>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

function PortalBody({ client }: { client: Client }) {
  const months = publishedMonths(client);
  const now = months[months.length - 1];
  const base = client.baseline;
  const milestones = client.milestones.map((item) =>
    item.id === "calls" && now ? { ...item, progress: now.calls } : item,
  );
  const next = milestones.find((item) => item.unlockedDaysAgo === null);
  const first = client.contact.split(" ")[0];
  const setting = client.onboarding.some((step) => !step.done);
  const jobs = months.reduce((sum, month) => sum + month.jobs, 0);
  const grew = base && now && now.calls > base.calls;
  const summary =
    grew && now
      ? `You had ${base.calls} calls a month when we started. Now it is ${now.calls}.`
      : base
        ? "Your starting point is saved. We are building the pieces that bring in calls."
        : "Welcome. We are getting everything ready so your phone can start ringing.";

  return (
    <div className="flex flex-col gap-5">
      <Hero
        title={`Hi ${first}`}
        summary={summary}
        figures={
          now && base
            ? [
                {
                  label: "Calls a month",
                  value: String(now.calls),
                  note: `Started at ${base.calls}`,
                },
                { label: "Jobs booked so far", value: String(jobs) },
                {
                  label: "Google reviews",
                  value: String(now.reviews),
                  note: `Started at ${base.reviews}`,
                },
              ]
            : undefined
        }
        orb={
          next ? (
            <div className="flex flex-col items-center gap-3">
              <Orb
                percent={(next.progress / next.target) * 100}
                value={
                  next.target > 1
                    ? `${Math.round((next.progress / next.target) * 100)}%`
                    : "Next"
                }
                caption={next.target > 1 ? "there" : "milestone"}
                label={`Next milestone: ${next.label}`}
                className="size-28 lg:size-40"
              />
              <span className="text-center font-semibold max-lg:max-w-28">
                {next.label}
              </span>
            </div>
          ) : undefined
        }
      />
      {setting && <SetupList client={client} />}
      {client.flagPlan && (
        <Panel title="What we are working on for you">
          <p className="whitespace-pre-line">{client.flagPlan}</p>
        </Panel>
      )}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-5">
          {now && (
            <Panel title="Your calls, month by month">
              <LineChart
                name="Calls"
                values={months.map((month) => month.calls)}
                labels={monthNames(client, months.length)}
                startLine={
                  base ? { value: base.calls, label: "Started at" } : undefined
                }
              />
              {client.reportPublished && client.reportNote && (
                <div className="bg-muted mt-4 flex flex-col gap-1.5 rounded-lg p-4">
                  <h3>What happened, and what we are doing</h3>
                  <p className="whitespace-pre-line">{client.reportNote}</p>
                </div>
              )}
              {!client.reportPublished && (
                <p className="caption-style text-subtle pt-3">
                  {monthLabel(1, true)} is being finished and will be here soon.
                </p>
              )}
            </Panel>
          )}
          {base && client.grid.length > 0 && (
            <Panel
              title="Where people find you on Google Maps"
              note={`You are in the top 3 in ${topThree(client.grid)} of ${client.grid.length} spots around ${client.area}`}
            >
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-6 sm:flex-row">
                  <MapGrid title="When we started" grid={base.grid} />
                  <MapGrid title="Now" grid={client.grid} />
                </div>
                <MapLegend />
              </div>
            </Panel>
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-5">
          {client.wins.length > 0 && (
            <Panel title="Good news" flush>
              <ul className="divide-border divide-y">
                {client.wins.map((win) => (
                  <li
                    key={win.text}
                    className="flex flex-col gap-1 px-5 py-3.5"
                  >
                    <span className="font-medium">{win.text}</span>
                    <span className="caption-style text-subtle">
                      {agoLabel(win.daysAgo)}
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
          {client.done.length > 0 && (
            <Panel title="What we just did" flush>
              <ul className="divide-border divide-y">
                {client.done.map((item) => (
                  <li key={item} className="flex gap-3 px-5 py-3">
                    <CheckIcon
                      aria-hidden
                      className="text-status-good mt-0.5 size-4 shrink-0"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </Panel>
          )}
          <Panel title="What is next" flush>
            <ol className="divide-border divide-y">
              {client.next.map((item) => (
                <li key={item} className="px-5 py-3">
                  {item}
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
      <Panel
        title="Your milestones"
        note={`${plural(milestones.filter((item) => item.unlockedDaysAgo !== null).length, "milestone")} reached`}
        flush
      >
        <ul className="divide-border divide-y">
          {milestones.map((milestone) => (
            <MilestoneRow key={milestone.id} milestone={milestone} />
          ))}
        </ul>
      </Panel>
      {now && (
        <Panel title="Your latest report">
          <ReportView client={client} count={months.length} short />
        </Panel>
      )}
      <AskForm client={client} />
    </div>
  );
}

export default function Portal() {
  const route = useRoute();
  const clients = useVela((state) => state.data.clients);
  const clientId = useVela((state) => state.viewer.clientId);
  const preview = useVela((state) => state.preview);
  const client =
    clients.find((item) => item.id === (route?.id || clientId)) ?? clients[0];
  if (!client) return null;
  return (
    <>
      <PortalBar client={client} />
      <div className="mx-auto max-w-[1040px] px-4 pb-24 sm:px-6">
        {preview === "loading" ? (
          <Skeleton />
        ) : preview === "error" ? (
          <Panel>
            <div role="alert" className="flex flex-col items-start gap-3">
              <h2>Your page did not load</h2>
              <p className="text-subtle">
                Try again in a moment. Your numbers are safe.
              </p>
              <Button
                variant="primary"
                size="md"
                onClick={() => useVela.setState({ preview: "ready" })}
              >
                Try again
              </Button>
            </div>
          </Panel>
        ) : preview === "empty" ? (
          <Panel>
            <h2>Your story starts soon</h2>
            <p className="text-subtle pt-2">
              Once your setup is done, your calls, wins and next steps show up
              here.
            </p>
          </Panel>
        ) : (
          <PortalBody key={client.id} client={client} />
        )}
      </div>
    </>
  );
}
