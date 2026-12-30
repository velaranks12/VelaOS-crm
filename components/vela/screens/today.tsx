"use client";

import Button from "@/components/_ui/button";
import { go } from "@/hooks/use-route";
import { canOpen, visibleLeads, visibleTasks } from "@/lib/vela/access";
import { money, plural, todayLong } from "@/lib/vela/format";
import {
  clientHealth,
  closerRamp,
  commission,
  daySummary,
  isOnboarding,
  isOpen,
  likelyValue,
  monthlyIncome,
  nextMoves,
  opsScore,
  roomForClients,
  weekTasks,
} from "@/lib/vela/rules";
import { useVela } from "@/stores/vela-store";
import ChevronIcon from "@/public/assets/images/vela/chevron-right.svg";
import Orb from "../shared/orb";
import Panel from "../shared/panel";
import Screen from "../shared/screen";
import { StatusDot } from "../shared/status-tag";
import { STATUS_LABELS } from "@/lib/status";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

type Glance = { label: string; value: string; note: string; to: string };

function useGlance(): Glance[] {
  const data = useVela((state) => state.data);
  const { role, personId } = useVela((state) => state.viewer);
  const { clients, leads, tasks, gates, automations, closers, settings } = data;
  const rows: Glance[] = [];

  if (role === "closer") {
    const closer = closers.find((item) => item.personId === personId);
    const mine = visibleLeads(leads, role, personId);
    if (closer) {
      const ramp = closerRamp(closer);
      const pay = commission(personId, clients, settings);
      const week = closer.weeks[closer.weeks.length - 1];
      rows.push(
        {
          label: "Calls this week",
          value: String(week.calls),
          note: `${week.booked} audit calls booked`,
          to: "scoreboard",
        },
        {
          label: "Your pay this month",
          value: money(pay.paid),
          note:
            pay.earned > settings.draw
              ? "Commission earned"
              : "Guaranteed amount",
          to: "scoreboard",
        },
        {
          label: "Likely to close",
          value: money(likelyValue(mine)),
          note: "A month, based on stage",
          to: "pipeline",
        },
        {
          label: "Clients closed",
          value: String(ramp.closed),
          note: ramp.onTrack ? "On track" : "Behind the bar",
          to: "scoreboard",
        },
      );
    }
    return rows;
  }

  if (role === "delivery") {
    const mine = visibleTasks(tasks, role, personId);
    const week = weekTasks(tasks, personId);
    const open = mine.filter((task) => task.status !== "Done");
    const hours = open.reduce((sum, task) => sum + task.hours, 0);
    return [
      {
        label: "Done this week",
        value: `${week.done} of ${week.due}`,
        note: `${week.percent}% of what was due`,
        to: "work",
      },
      {
        label: "Still to do",
        value: plural(open.length, "task"),
        note: `About ${hours} hours`,
        to: "work",
      },
      {
        label: "Stuck",
        value: String(open.filter((task) => task.status === "Blocked").length),
        note: "Waiting on someone else",
        to: "work",
      },
    ];
  }

  if (role === "founder") {
    rows.push({
      label: "Likely new income",
      value: money(likelyValue(leads)),
      note: `A month, from ${plural(leads.filter(isOpen).length, "open lead")}`,
      to: "pipeline",
    });
  }
  const onboarding = clients.filter(isOnboarding).length;
  const { room, limit } = roomForClients(data);
  rows.push(
    {
      label: "Room for new clients",
      value: String(room),
      note: `${limit.name} has the least time`,
      to: "team",
    },
    {
      label: "Getting set up",
      value: plural(onboarding, "client"),
      note: "Checklist still open",
      to: "clients",
    },
    {
      label: "Waiting for approval",
      value: String(gates.filter((gate) => gate.status === "Waiting").length),
      note: "Work ready for a yes",
      to: "approvals",
    },
    {
      label: "Automations working",
      value: `${automations.filter((item) => item.state !== "Failed").length} of ${automations.length}`,
      note: "Sample connections",
      to: "automations",
    },
  );
  return rows;
}

export default function Today() {
  const data = useVela((state) => state.data);
  const { role, personId } = useVela((state) => state.viewer);
  const person = data.people.find((item) => item.id === personId);
  const moves = nextMoves(data, role, personId);
  const shown = moves.slice(0, 5);
  const glance = useGlance();
  const income = monthlyIncome(data.clients);
  const goal = data.settings.goal;
  const score = opsScore(data);
  const week = weekTasks(data.tasks, personId);
  const closer = data.closers.find((item) => item.personId === personId);
  const lastWeek = closer?.weeks[closer.weeks.length - 1];
  const wins = data.clients
    .flatMap((client) => client.wins.map((win) => ({ ...win, client })))
    .sort((a, b) => a.daysAgo - b.daysAgo)
    .slice(0, 4);
  const watch = data.clients
    .map((client) => ({ client, health: clientHealth(client) }))
    .sort((a, b) => a.health.score - b.health.score)
    .slice(0, 4);

  const mine = visibleTasks(data.tasks, role, personId).filter(
    (task) => task.status !== "Done",
  );
  const figures =
    role === "founder"
      ? [
          { label: "Monthly income", value: money(income) },
          { label: "Goal", value: money(goal) },
          { label: "Clients", value: String(data.clients.length) },
        ]
      : role === "closer" && lastWeek
        ? [
            { label: "Booked this week", value: String(lastWeek.booked) },
            { label: "Closed this week", value: String(lastWeek.closed) },
          ]
        : [
            {
              label: "Late tasks",
              value: String(mine.filter((task) => task.dueIn < 0).length),
            },
            {
              label: "Due today",
              value: String(mine.filter((task) => task.dueIn === 0).length),
            },
          ];

  const orb =
    role === "founder" ? (
      <Orb
        percent={(income / goal) * 100}
        value={`${Math.round((income / goal) * 100)}%`}
        caption="of goal"
        label="Monthly income against the goal"
        className="size-32 lg:size-44"
      />
    ) : role === "closer" && lastWeek ? (
      <Orb
        percent={(lastWeek.calls / 250) * 100}
        value={String(lastWeek.calls)}
        caption="of 250 calls"
        label="Calls this week against the target"
        className="size-32 lg:size-44"
      />
    ) : role === "delivery" ? (
      <Orb
        percent={week.percent}
        value={`${week.percent}%`}
        caption="done"
        label="Work finished this week"
        className="size-32 lg:size-44"
      />
    ) : (
      <Orb
        percent={score.score}
        value={String(score.score)}
        caption="ops score"
        label="Operations score"
        className="size-32 lg:size-44"
      />
    );

  return (
    <Screen
      title={`${greeting()}, ${person?.name.split(" ")[0] ?? "team"}`}
      summary={daySummary(data, role, personId)}
      figures={figures}
      orb={orb}
      empty={{
        title: "Your day starts here",
        body: "Once you add a lead or a client, this screen tells you what to do first and why.",
        action: canOpen(role, "pipeline") ? (
          <Button
            variant="primary"
            size="md"
            onClick={() => {
              useVela.setState({ preview: "ready", leadFormOpen: true });
              go("pipeline");
            }}
          >
            Add a lead
          </Button>
        ) : undefined,
      }}
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-5">
          <Panel title="Do these first" note={todayLong()} flush>
            {shown.length ? (
              <ol className="divide-border divide-y">
                {shown.map((move, index) => (
                  <li
                    key={move.id}
                    className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:gap-5"
                  >
                    <div className="flex min-w-0 flex-1 gap-3">
                      <StatusDot status={move.status} className="mt-1.5" />
                      <div className="flex min-w-0 flex-col gap-1">
                        <h3>
                          <span className="sr-only">
                            {STATUS_LABELS[move.status]}:{" "}
                          </span>
                          {move.title}
                        </h3>
                        <p className="text-subtle">{move.why}</p>
                      </div>
                    </div>
                    <Button
                      variant={index === 0 ? "primary" : "secondary"}
                      className="ml-5 self-start sm:ml-0 sm:self-center"
                      onClick={() => go(move.to)}
                    >
                      {move.cta}
                    </Button>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-subtle px-5 pb-6">
                You are all caught up. New work shows here the moment it needs
                you.
              </p>
            )}
            {moves.length > shown.length && (
              <p className="caption-style border-border text-subtle border-t px-5 py-3">
                {plural(moves.length - shown.length, "more item")} can wait
                until these are done.
              </p>
            )}
          </Panel>
          {canOpen(role, "clients") && role !== "delivery" && (
            <Panel title="Recent client wins" flush>
              <ul className="divide-border divide-y">
                {wins.map((win) => (
                  <li
                    key={win.client.id + win.text}
                    className="flex flex-col gap-0.5 px-5 py-3"
                  >
                    <span>{win.text}</span>
                    <span className="caption-style text-subtle">
                      {win.client.company},{" "}
                      {win.daysAgo === 1
                        ? "yesterday"
                        : `${win.daysAgo} days ago`}
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-5">
          <Panel title="At a glance" flush>
            <ul className="divide-border divide-y">
              {glance.map((row) => (
                <li key={row.label}>
                  <Button
                    variant="item"
                    size="none"
                    className="items-center gap-3 rounded-none px-5 py-3"
                    onClick={() => go(row.to)}
                  >
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-[14px] leading-snug">
                        {row.label}
                      </span>
                      <span className="caption-style text-subtle">
                        {row.note}
                      </span>
                    </span>
                    <span className="text-[17px] leading-none font-bold">
                      {row.value}
                    </span>
                    <ChevronIcon aria-hidden className="text-subtle size-3.5" />
                  </Button>
                </li>
              ))}
            </ul>
          </Panel>
          {canOpen(role, "clients") && role !== "delivery" && (
            <Panel title="Clients to watch" flush>
              <ul className="divide-border divide-y">
                {watch.map(({ client, health }) => (
                  <li key={client.id}>
                    <Button
                      variant="item"
                      size="none"
                      className="items-center gap-3 rounded-none px-5 py-3"
                      onClick={() => go(`client-${client.id}`)}
                    >
                      <StatusDot status={health.status} />
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="truncate text-[14px] leading-snug">
                          {client.company}
                        </span>
                        <span className="caption-style text-subtle truncate">
                          {health.reasons[0]?.text ?? "Doing well"}
                        </span>
                      </span>
                      <span className="text-[15px] font-bold tabular-nums">
                        {health.score}
                        <span className="sr-only">
                          {" "}
                          out of 100, {STATUS_LABELS[health.status]}
                        </span>
                      </span>
                    </Button>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      </div>
    </Screen>
  );
}
