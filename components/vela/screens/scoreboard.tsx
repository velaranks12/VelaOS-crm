"use client";

import { useState } from "react";
import FilterMenu from "@/components/_common/filter-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/_ui/table";
import type { Closer } from "@/data/vela";
import { money, plural } from "@/lib/vela/format";
import { RAMP, closerRamp, commission } from "@/lib/vela/rules";
import { useVela } from "@/stores/vela-store";
import LineChart from "../shared/line-chart";
import Meter from "../shared/meter";
import Panel from "../shared/panel";
import PersonChip from "../shared/person";
import Screen from "../shared/screen";
import StatusTag from "../shared/status-tag";

const WEEKS = ["3 weeks ago", "2 weeks ago", "Last week", "This week"];

function CloserPanel({ closer }: { closer: Closer }) {
  const clients = useVela((state) => state.data.clients);
  const settings = useVela((state) => state.data.settings);
  const ramp = closerRamp(closer);
  const pay = commission(closer.personId, clients, settings);
  const bars = [
    {
      label: `${RAMP.bookedBy30} audit calls booked by day 30`,
      value: Math.min(ramp.booked, RAMP.bookedBy30),
      goal: RAMP.bookedBy30,
      reached: ramp.booked >= RAMP.bookedBy30,
    },
    {
      label: "First client closed by day 60",
      value: Math.min(ramp.closed, RAMP.closedBy60),
      goal: RAMP.closedBy60,
      reached: ramp.closed >= RAMP.closedBy60,
    },
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <Panel
        title="Week by week"
        note={<PersonChip id={closer.personId} />}
        action={
          <StatusTag status={ramp.onTrack ? "good" : "warning"}>
            {ramp.onTrack ? "On track" : "Behind"}
          </StatusTag>
        }
        flush
      >
        <div className="overflow-x-auto">
          <Table aria-label="Weekly numbers">
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Week</TableHead>
                <TableHead className="text-right">Calls</TableHead>
                <TableHead className="hidden text-right sm:table-cell">
                  Conversations
                </TableHead>
                <TableHead className="text-right">Booked</TableHead>
                <TableHead className="text-right">Closed</TableHead>
                <TableHead className="hidden pr-5 text-right sm:table-cell">
                  Cost per booked call
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {closer.weeks.map((week, index) => (
                <TableRow key={WEEKS[index]} className="last:border-b-0">
                  <TableCell className="pl-5">{WEEKS[index]}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {week.calls}
                  </TableCell>
                  <TableCell className="hidden text-right tabular-nums sm:table-cell">
                    {week.conversations}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {week.booked}
                  </TableCell>
                  <TableCell className="pr-5 text-right tabular-nums sm:pr-3">
                    {week.closed}
                  </TableCell>
                  <TableCell className="hidden pr-5 text-right tabular-nums sm:table-cell">
                    {week.booked
                      ? money(week.cost / week.booked)
                      : "None booked"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="border-border border-t p-5">
          <LineChart
            name="Audit calls booked"
            period="Week"
            values={closer.weeks.map((week) => week.booked)}
            labels={["3 ago", "2 ago", "Last", "This"]}
          />
        </div>
      </Panel>
      <div className="flex min-w-0 flex-col gap-5">
        <Panel title="The first 60 days" note={`Day ${closer.daysIn}`}>
          <ul className="flex flex-col gap-5">
            {bars.map((bar) => (
              <li key={bar.label} className="flex flex-col gap-2">
                <span className="flex justify-between gap-3">
                  <span>{bar.label}</span>
                  <span className="font-semibold whitespace-nowrap">
                    {bar.reached ? "Reached" : `${bar.value} of ${bar.goal}`}
                  </span>
                </span>
                <Meter
                  label={bar.label}
                  percent={(bar.value / bar.goal) * 100}
                  status={bar.reached || ramp.onTrack ? "good" : "warning"}
                />
              </li>
            ))}
          </ul>
          {!ramp.onTrack && (
            <p className="text-subtle pt-4">
              Day {closer.daysIn} should be near{" "}
              {plural(ramp.expected, "booked call")}. Sit down together this
              week and listen to three calls.
            </p>
          )}
        </Panel>
        <Panel
          title="Pay this month"
          note={`Commission on ${settings.basis === "First month only" ? "the first month" : "the first 12 months"}`}
        >
          <dl className="divide-border divide-y">
            {pay.lines.map((line) => (
              <div
                key={line.client.id}
                className="flex justify-between gap-4 py-2.5 first:pt-0"
              >
                <dt className="flex min-w-0 flex-col gap-0.5">
                  <span className="truncate">{line.client.company}</span>
                  <span className="caption-style text-subtle">
                    {line.rate}% of {money(line.client.monthly)},{" "}
                    {line.client.source.toLowerCase()}
                  </span>
                </dt>
                <dd className="tabular-nums">{money(line.amount)}</dd>
              </div>
            ))}
            {!pay.lines.length && (
              <p className="text-subtle pb-3">No commission yet this month.</p>
            )}
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-subtle">Guaranteed amount</dt>
              <dd className="tabular-nums">{money(settings.draw)}</dd>
            </div>
            <div className="flex justify-between gap-4 pt-3 font-bold">
              <dt>They get the higher one</dt>
              <dd className="tabular-nums">{money(pay.paid)}</dd>
            </div>
          </dl>
        </Panel>
      </div>
    </div>
  );
}

export default function Scoreboard() {
  const data = useVela((state) => state.data);
  const { role, personId } = useVela((state) => state.viewer);
  const [picked, setPicked] = useState(data.closers[0]?.personId ?? "");
  const mine = role === "closer";
  const closers = mine
    ? data.closers.filter((closer) => closer.personId === personId)
    : data.closers;
  const current =
    closers.find((closer) => closer.personId === picked) ?? closers[0];
  const weeks = closers.map((closer) => closer.weeks[closer.weeks.length - 1]);
  const total = (
    key: "calls" | "conversations" | "booked" | "closed" | "cost",
  ) => weeks.reduce((sum, week) => sum + week[key], 0);
  const booked = total("booked");
  const talkRate = Math.round(
    (total("conversations") / Math.max(1, total("calls"))) * 100,
  );

  return (
    <Screen
      title={mine ? "Your scoreboard" : "Sales scoreboard"}
      summary={`${plural(booked, "audit call")} booked this week. About ${talkRate} of every 100 calls became a real conversation.`}
      figures={[
        { label: "Calls", value: String(total("calls")) },
        { label: "Conversations", value: String(total("conversations")) },
        { label: "Booked", value: String(booked) },
        { label: "Closed", value: String(total("closed")) },
        {
          label: "Cost per booked call",
          value: booked ? money(total("cost") / booked) : "None yet",
        },
      ]}
      isEmpty={!current}
      empty={{
        title: "No sales numbers yet",
        body: "Log calls on a lead and the week fills in by itself.",
      }}
    >
      {!mine && (
        <FilterMenu
          label="Closer"
          value={current?.personId ?? ""}
          onChange={setPicked}
          className="self-start"
          options={closers.map((closer) => ({
            value: closer.personId,
            label:
              data.people.find((person) => person.id === closer.personId)
                ?.name ?? "",
          }))}
        />
      )}
      {current && <CloserPanel key={current.personId} closer={current} />}
    </Screen>
  );
}
