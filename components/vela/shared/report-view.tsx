"use client";

import type { Client } from "@/data/vela";
import { money, monthLabel, plural } from "@/lib/vela/format";
import LineChart from "./line-chart";
import MapGrid, { MapLegend } from "./map-grid";

export function monthNames(client: Client, count: number) {
  return Array.from({ length: count }, (_, index) =>
    monthLabel(client.months.length - index),
  );
}

function change(now: number, before: number | undefined) {
  if (before === undefined) return "First month";
  if (now === before) return "Same as the month before";
  return `${now > before ? "Up" : "Down"} ${Math.abs(now - before)} from the month before`;
}

function average(grid: number[]) {
  return (grid.reduce((sum, rank) => sum + rank, 0) / grid.length).toFixed(1);
}

export function KeywordList({ client }: { client: Client }) {
  return (
    <ul className="divide-border divide-y">
      {client.keywords.map((keyword) => (
        <li
          key={keyword.term}
          className="flex items-center justify-between gap-4 py-2.5"
        >
          <span className="min-w-0">{keyword.term}</span>
          <span className="shrink-0 text-right">
            <span className="text-subtle">
              {keyword.start ? `${keyword.start} to ` : "New, "}
            </span>
            <span className="font-bold">{keyword.now ?? "not found yet"}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function ReportView({
  client,
  count,
  short,
}: {
  client: Client;
  count: number;
  short?: boolean;
}) {
  const months = client.months.slice(0, count);
  const now = months[count - 1];
  const before = months[count - 2];
  if (!now) return null;
  const month = monthLabel(client.months.length - count + 1, true);
  const facts = [
    {
      label: "Calls",
      value: String(now.calls),
      note: change(now.calls, before?.calls),
    },
    {
      label: "Booked jobs",
      value: String(now.jobs),
      note: change(now.jobs, before?.jobs),
    },
    {
      label: "Average spot on Google Maps",
      value: average(client.grid),
      note: client.baseline
        ? `Started at ${average(client.baseline.grid)}. Lower is better.`
        : "Lower is better",
    },
    {
      label: "Ad cost per lead",
      value: now.spend ? money(now.spend / now.leads) : "No ads",
      note: now.spend
        ? `${money(now.spend)} spent on ads`
        : "Every lead came in free",
    },
  ];

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-1.5">
        <span className="text-subtle">
          {month} report for {client.company}
        </span>
        <p className="flex flex-wrap items-baseline gap-x-3">
          <span className="text-[44px] leading-none font-bold tracking-[-0.03em]">
            {now.leads}
          </span>
          <span className="text-[17px] font-semibold">new leads</span>
        </p>
        <span className="text-subtle">{change(now.leads, before?.leads)}</span>
      </div>
      {client.reportNote && count === client.months.length && (
        <div className="bg-muted flex flex-col gap-1.5 rounded-lg p-4">
          <h3>A note from your team</h3>
          <p className="whitespace-pre-line">{client.reportNote}</p>
        </div>
      )}
      <dl className="divide-border border-border grid divide-y border-y sm:grid-cols-2 sm:divide-y-0">
        {facts.map((fact, index) => (
          <div
            key={fact.label}
            className={
              index % 2
                ? "border-border flex flex-col gap-1 py-4 sm:border-l sm:pl-5"
                : "flex flex-col gap-1 py-4 sm:pr-5"
            }
          >
            <dt className="text-subtle">{fact.label}</dt>
            <dd className="text-[22px] leading-tight font-bold tracking-[-0.02em]">
              {fact.value}
            </dd>
            <dd className="caption-style text-subtle">{fact.note}</dd>
          </div>
        ))}
      </dl>
      <LineChart
        name="Leads each month"
        values={months.map((item) => item.leads)}
        labels={monthNames(client, count)}
      />
      {!short && (
        <div className="grid gap-7 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <h3>What we did</h3>
            <ul className="divide-border divide-y">
              {client.done.map((item) => (
                <li key={item} className="py-2.5">
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-2">
            <h3>What is next</h3>
            <ul className="divide-border divide-y">
              {client.next.map((item) => (
                <li key={item} className="py-2.5">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
      {client.baseline && !short && (
        <div className="flex flex-col gap-4">
          <h3>Where you show up on Google Maps</h3>
          <div className="flex flex-col gap-6 sm:flex-row">
            <MapGrid title="When we started" grid={client.baseline.grid} />
            <MapGrid title="Now" grid={client.grid} />
          </div>
          <MapLegend />
        </div>
      )}
      <div className="flex flex-col gap-2">
        <h3>Your searches, then and now</h3>
        <KeywordList client={client} />
      </div>
      <p className="text-subtle">
        Your Google profile had {now.views.toLocaleString("en-US")} views. You
        have {plural(now.reviews, "review")} at {client.rating} stars, and AI
        answers mentioned you {plural(client.aiMentions, "time")}.
      </p>
    </div>
  );
}
