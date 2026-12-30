"use client";

import type { Person } from "@/data/vela";
import { plural } from "@/lib/vela/format";
import {
  loadStatus,
  opsScore,
  personLoad,
  roomForClients,
  weekTasks,
} from "@/lib/vela/rules";
import { STATUS_LABELS, scoreStatus } from "@/lib/status";
import { useVela } from "@/stores/vela-store";
import DataTable, { type Column } from "../shared/data-table";
import Meter from "../shared/meter";
import Orb from "../shared/orb";
import Panel from "../shared/panel";
import { Initials } from "../shared/person";
import Screen from "../shared/screen";

export default function Team() {
  const data = useVela((state) => state.data);
  const score = opsScore(data);
  const { room, limit } = roomForClients(data);
  const team = data.people.filter(
    (person) => person.role === "delivery" || person.role === "automation",
  );
  const week = weekTasks(data.tasks);
  const weakest = [...score.parts].sort((a, b) => a.value - b.value)[0];
  const columns: Column<Person>[] = [
    {
      key: "name",
      label: "Person",
      sort: (person) => person.name,
      cell: (person) => (
        <span className="flex min-w-0 items-center gap-3">
          <Initials name={person.name} className="size-8" />
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate font-semibold">{person.name}</span>
            <span className="caption-style text-subtle truncate">
              {person.title}
            </span>
          </span>
        </span>
      ),
    },
    {
      key: "done",
      label: "Done this week",
      hide: "sm",
      sort: (person) => weekTasks(data.tasks, person.id).percent,
      cell: (person) => {
        const own = weekTasks(data.tasks, person.id);
        return own.due ? (
          <span>
            {own.done} of {own.due}{" "}
            <span className="text-subtle">({own.percent}%)</span>
          </span>
        ) : (
          <span className="text-subtle">Nothing due</span>
        );
      },
    },
    {
      key: "stuck",
      label: "Stuck",
      hide: "md",
      right: true,
      sort: (person) =>
        data.tasks.filter(
          (task) => task.ownerId === person.id && task.status === "Blocked",
        ).length,
      cell: (person) =>
        data.tasks.filter(
          (task) => task.ownerId === person.id && task.status === "Blocked",
        ).length,
    },
    {
      key: "load",
      label: "Hours booked this week",
      sort: (person) => personLoad(person, data).percent,
      cell: (person) => {
        const load = personLoad(person, data);
        const status = loadStatus(load.percent);
        return (
          <span className="flex w-36 flex-col gap-1.5 sm:w-56">
            <span className="caption-style flex justify-between gap-2">
              <span>
                {load.hours} of {person.hoursPerWeek}
              </span>
              <span className="text-subtle">
                {status === "critical"
                  ? "Too much"
                  : status === "warning"
                    ? "Nearly full"
                    : "Has room"}
              </span>
            </span>
            <Meter
              label={`${person.name} hours booked`}
              percent={load.percent}
              status={status}
            />
          </span>
        );
      },
    },
  ];

  return (
    <Screen
      title="Team"
      summary={
        room
          ? `There is room for ${plural(room, "more client")} before ${limit.name} runs out of hours.`
          : `${limit.name} is full. Free up some time before the next client starts.`
      }
      figures={[
        { label: "Room for clients", value: String(room) },
        { label: "Tasks done this week", value: `${week.percent}%` },
      ]}
      orb={
        <Orb
          percent={score.score}
          value={String(score.score)}
          caption="ops score"
          label="Operations score"
          className="size-32 lg:size-40"
        />
      }
      empty={{
        title: "No one on the team yet",
        body: "Add people to see who has room and who needs help.",
      }}
    >
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Panel
          title="Who has room"
          note="Regular client hours plus tasks due in the next 7 days"
          flush
        >
          <DataTable
            label="Team workload"
            rows={team}
            columns={columns}
            rowKey={(person) => person.id}
          />
        </Panel>
        <Panel
          title="What makes up the ops score"
          note={`Biggest lift: ${weakest.label.toLowerCase()}`}
        >
          <ul className="flex flex-col gap-5">
            {score.parts.map((part) => (
              <li key={part.key} className="flex flex-col gap-2">
                <span className="flex justify-between gap-3">
                  <span>{part.label}</span>
                  <span className="font-semibold tabular-nums">
                    {part.value}
                  </span>
                </span>
                <Meter
                  label={part.label}
                  percent={part.value}
                  status={scoreStatus(part.value)}
                />
                <span className="caption-style text-subtle">
                  {STATUS_LABELS[scoreStatus(part.value)]}, counts for{" "}
                  {data.settings.weights[part.key]}%
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </Screen>
  );
}
