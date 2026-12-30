"use client";

import { useState } from "react";
import { Input } from "@/components/_ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/_ui/tabs";
import type { Client } from "@/data/vela";
import { go, useRoute } from "@/hooks/use-route";
import { canSeeClientMoney } from "@/lib/vela/access";
import { listWords, money, plural } from "@/lib/vela/format";
import {
  baselineMissing,
  callTrend,
  clientHealth,
  isOnboarding,
  monthlyIncome,
  needsFlag,
} from "@/lib/vela/rules";
import { STATUS_LABELS, TREND_LABELS } from "@/lib/status";
import { useVela } from "@/stores/vela-store";
import ClientPage from "../client/client-page";
import DataTable, { RowName, type Column } from "../shared/data-table";
import Meter from "../shared/meter";
import Panel from "../shared/panel";
import Screen from "../shared/screen";
import StatusTag from "../shared/status-tag";

const FILTERS = [
  { value: "all", label: "All", test: () => true },
  {
    value: "attention",
    label: "Needs attention",
    test: (client: Client) =>
      needsFlag(client) ||
      baselineMissing(client) ||
      clientHealth(client).status !== "good",
  },
  { value: "setup", label: "Getting set up", test: isOnboarding },
];

function columns(withMoney: boolean): Column<Client>[] {
  const list: Column<Client>[] = [
    {
      key: "company",
      label: "Client",
      sort: (client) => client.company,
      cell: (client) => (
        <RowName
          name={client.company}
          note={`${client.trade}, ${client.area}`}
          onOpen={() => go(`client-${client.id}`)}
        />
      ),
    },
    {
      key: "health",
      label: "Health",
      sort: (client) => clientHealth(client).score,
      cell: (client) => {
        const health = clientHealth(client);
        return (
          <StatusTag status={health.status}>
            {health.score}, {STATUS_LABELS[health.status].toLowerCase()}
          </StatusTag>
        );
      },
    },
    {
      key: "why",
      label: "Main reason",
      hide: "lg",
      cell: (client) => (
        <span className="text-soft block max-w-64 truncate">
          {clientHealth(client).reasons[0]?.text ?? "Nothing pulling it down"}
        </span>
      ),
    },
    {
      key: "phase",
      label: "Phase",
      hide: "md",
      sort: (client) => client.startedDaysAgo,
      cell: (client) => client.phase,
    },
    {
      key: "setup",
      label: "Setup",
      hide: "lg",
      sort: (client) => client.onboarding.filter((step) => step.done).length,
      cell: (client) => {
        const done = client.onboarding.filter((step) => step.done).length;
        return done === client.onboarding.length ? (
          <span className="text-subtle">Finished</span>
        ) : (
          <span className="flex w-28 flex-col gap-1.5">
            <span className="caption-style">
              {done} of {client.onboarding.length} steps
            </span>
            <Meter
              label={`${client.company} setup`}
              percent={(done / client.onboarding.length) * 100}
            />
          </span>
        );
      },
    },
    {
      key: "calls",
      label: "Calls a month",
      hide: "sm",
      right: true,
      sort: (client) => client.months[client.months.length - 1]?.calls ?? -1,
      cell: (client) => {
        const last = client.months[client.months.length - 1];
        const trend = callTrend(client);
        return last ? (
          <span className="flex flex-col items-end gap-0.5">
            <span>{last.calls}</span>
            <span className="caption-style text-subtle">
              {trend ? TREND_LABELS[trend] : ""}
            </span>
          </span>
        ) : (
          <span className="text-subtle">Too soon</span>
        );
      },
    },
  ];
  if (withMoney) {
    list.push({
      key: "monthly",
      label: "Monthly",
      hide: "md",
      right: true,
      sort: (client) => client.monthly,
      cell: (client) => money(client.monthly),
    });
  }
  return list;
}

function ClientList() {
  const clients = useVela((state) => state.data.clients);
  const role = useVela((state) => state.viewer.role);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const withMoney = canSeeClientMoney(role);
  const attention = clients.filter(FILTERS[1].test);
  const setup = clients.filter(isOnboarding);
  const rows = clients
    .filter(FILTERS.find((item) => item.value === filter)?.test ?? (() => true))
    .filter((client) =>
      `${client.company} ${client.contact} ${client.trade} ${client.area}`
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
    )
    .sort((a, b) => clientHealth(a).score - clientHealth(b).score);
  const flagged = clients.filter(
    (client) => needsFlag(client) && !client.flagPlan,
  );
  const average = Math.round(
    clients.reduce((sum, client) => sum + clientHealth(client).score, 0) /
      clients.length,
  );

  return (
    <Screen
      title="Clients"
      summary={
        flagged.length
          ? `${listWords(flagged.map((client) => client.company))} ${flagged.length === 1 ? "needs" : "need"} a written plan this week.`
          : "Every client that slowed down has a plan."
      }
      figures={[
        { label: "Clients", value: String(clients.length) },
        { label: "Average health", value: String(average) },
        ...(withMoney
          ? [{ label: "Monthly income", value: money(monthlyIncome(clients)) }]
          : []),
      ]}
      empty={{
        title: "No clients yet",
        body: "Mark a lead as paid and the client appears here with a setup checklist.",
      }}
    >
      <Tabs value={filter} onValueChange={setFilter} className="gap-4">
        <div className="border-border flex flex-wrap items-center justify-between gap-x-6 border-b">
          <TabsList className="max-w-full overflow-x-auto">
            {FILTERS.map((item) => (
              <TabsTrigger key={item.value} value={item.value}>
                {item.label}
                {item.value === "attention" && ` (${attention.length})`}
                {item.value === "setup" && ` (${setup.length})`}
              </TabsTrigger>
            ))}
          </TabsList>
          <Input
            type="search"
            aria-label="Search clients"
            placeholder="Search clients"
            className="mt-2 mb-3 h-8 w-full rounded-full sm:my-0 sm:w-52"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <Panel flush>
          <DataTable
            label={`Clients, ${plural(rows.length, "row")}`}
            rows={rows}
            columns={columns(withMoney)}
            rowKey={(client) => client.id}
            onOpen={(client) => go(`client-${client.id}`)}
            noMatch={{
              text: "No client fits that search.",
              onClear: () => {
                setFilter("all");
                setSearch("");
              },
            }}
          />
        </Panel>
      </Tabs>
    </Screen>
  );
}

export default function Clients() {
  const route = useRoute();
  const client = useVela((state) =>
    state.data.clients.find((item) => item.id === route?.id),
  );
  return client ? (
    <ClientPage key={client.id} client={client} tab={route?.tab ?? ""} />
  ) : (
    <ClientList />
  );
}
