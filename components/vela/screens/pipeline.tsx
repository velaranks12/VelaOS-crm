"use client";

import { useState } from "react";
import FilterMenu from "@/components/_common/filter-menu";
import Button from "@/components/_ui/button";
import { Input } from "@/components/_ui/input";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/_ui/tabs";
import { STAGES, type Lead } from "@/data/vela";
import { go, useRoute } from "@/hooks/use-route";
import { visibleLeads } from "@/lib/vela/access";
import { dueLabel, money, plural } from "@/lib/vela/format";
import {
  isOpen,
  leadUrgency,
  likelyValue,
  pipelineValue,
} from "@/lib/vela/rules";
import { useVela } from "@/stores/vela-store";
import PlusIcon from "@/public/assets/images/_common/plus.svg";
import Board from "../pipeline/board";
import { ExportDialog, ImportDialog } from "../pipeline/csv-dialogs";
import LeadFormDialog from "../pipeline/lead-form";
import LeadSheet from "../pipeline/lead-sheet";
import Territories from "../pipeline/territories";
import DataTable, { RowName, type Column } from "../shared/data-table";
import Panel from "../shared/panel";
import PersonChip from "../shared/person";
import Screen from "../shared/screen";
import StatusTag from "../shared/status-tag";

const ORDER = { critical: 0, warning: 1, good: 2, neutral: 3 };

const COLUMNS: Column<Lead>[] = [
  {
    key: "company",
    label: "Company",
    sort: (lead) => lead.company,
    cell: (lead) => (
      <RowName
        name={lead.company}
        note={`${lead.trade}, ${lead.area}`}
        onOpen={() => go(`lead-${lead.id}`)}
      />
    ),
  },
  {
    key: "status",
    label: "Status",
    sort: (lead) => ORDER[leadUrgency(lead).status],
    cell: (lead) => {
      const urgency = leadUrgency(lead);
      return (
        <StatusTag status={urgency.status}>
          {lead.firstReply
            ? urgency.reason
            : urgency.reason.replace(" for a first call", "")}
        </StatusTag>
      );
    },
  },
  {
    key: "stage",
    label: "Stage",
    hide: "md",
    sort: (lead) => STAGES.indexOf(lead.stage),
    cell: (lead) => lead.stage,
  },
  {
    key: "next",
    label: "Next step",
    hide: "lg",
    sort: (lead) => lead.nextIn,
    cell: (lead) => (
      <span className="flex flex-col gap-0.5">
        <span className="max-w-52 truncate">{lead.nextStep}</span>
        <span className="caption-style text-subtle">
          {dueLabel(lead.nextIn)}
        </span>
      </span>
    ),
  },
  {
    key: "source",
    label: "Source",
    hide: "lg",
    sort: (lead) => lead.source,
    cell: (lead) => lead.source,
  },
  {
    key: "owner",
    label: "Owner",
    hide: "lg",
    sort: (lead) => lead.ownerId,
    cell: (lead) => <PersonChip id={lead.ownerId} />,
  },
  {
    key: "monthly",
    label: "Monthly",
    hide: "sm",
    right: true,
    sort: (lead) => lead.monthly,
    cell: (lead) => money(lead.monthly),
  },
];

const ALL = "all";

export default function Pipeline() {
  const route = useRoute();
  const data = useVela((state) => state.data);
  const { role, personId } = useVela((state) => state.viewer);
  const [search, setSearch] = useState("");
  const [source, setSource] = useState(ALL);
  const [show, setShow] = useState("open");
  const [owner, setOwner] = useState(ALL);
  const [dialog, setDialog] = useState<"import" | "export" | null>(null);
  const leads = visibleLeads(data.leads, role, personId);
  const open = leads.filter(isOpen);
  const waiting = open.filter((lead) => !lead.firstReply);
  const late = open.filter((lead) => lead.nextIn < 0);
  const filtered = leads
    .filter((lead) =>
      show === "open"
        ? isOpen(lead)
        : show === ALL
          ? true
          : lead.stage === show,
    )
    .filter((lead) => source === ALL || lead.source === source)
    .filter((lead) => owner === ALL || lead.ownerId === owner)
    .filter((lead) =>
      `${lead.company} ${lead.contact} ${lead.trade} ${lead.area}`
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
    )
    .sort(
      (a, b) =>
        Number(a.firstReply) - Number(b.firstReply) ||
        ORDER[leadUrgency(a).status] - ORDER[leadUrgency(b).status] ||
        a.nextIn - b.nextIn,
    );
  const clear = () => {
    setSearch("");
    setSource(ALL);
    setShow("open");
    setOwner(ALL);
  };
  const sellers = data.people.filter((person) =>
    leads.some((lead) => lead.ownerId === person.id),
  );
  const add = (
    <Button
      variant="primary"
      size="md"
      onClick={() => useVela.setState({ leadFormOpen: true })}
    >
      <PlusIcon aria-hidden className="size-4" />
      Add a lead
    </Button>
  );
  const parts = [
    waiting.length
      ? `${plural(waiting.length, "new lead")} ${waiting.length === 1 ? "is" : "are"} waiting for a first call`
      : "Every new lead has been called",
    late.length
      ? `${plural(late.length, "next step")} ${late.length === 1 ? "is" : "are"} late`
      : "nothing is late",
  ];

  return (
    <>
      <Screen
        title="Pipeline"
        summary={`${parts.join(" and ")}.`}
        figures={[
          { label: "Open leads", value: String(open.length) },
          { label: "Worth a month", value: money(pipelineValue(leads)) },
          { label: "Likely to close", value: money(likelyValue(leads)) },
        ]}
        actions={
          <>
            {add}
            <Button
              variant="subtle"
              size="md"
              onClick={() => setDialog("import")}
            >
              Import
            </Button>
            <Button
              variant="subtle"
              size="md"
              onClick={() => setDialog("export")}
            >
              Export
            </Button>
          </>
        }
        isEmpty={!leads.length}
        empty={{
          title: "No leads yet",
          body: "Add the first one by hand, or import a list. The reply clock starts right away.",
          action: add,
        }}
      >
        <Tabs
          value={route?.tab === "territories" ? "territories" : undefined}
          defaultValue="list"
          key={route?.tab === "territories" ? "territories" : "leads"}
          onValueChange={(value) => {
            if (value === "territories") go("territories");
            else if (route?.tab === "territories") go("pipeline");
          }}
          className="gap-4"
        >
          <div className="border-border flex flex-wrap items-center justify-between gap-x-6 border-b">
            <TabsList>
              <TabsTrigger value="list">List</TabsTrigger>
              <TabsTrigger value="board">Board</TabsTrigger>
              <TabsTrigger value="territories">Territories</TabsTrigger>
            </TabsList>
            {route?.tab !== "territories" && (
              <div className="flex w-full flex-wrap items-center gap-2 pt-2 pb-3 md:w-auto md:py-2">
                <Input
                  type="search"
                  aria-label="Search leads"
                  placeholder="Search leads"
                  className="h-8 w-full rounded-full sm:w-44"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                <FilterMenu
                  label="Show"
                  value={show}
                  onChange={setShow}
                  options={[
                    { value: "open", label: "Open" },
                    { value: ALL, label: "All" },
                    ...STAGES.map((stage) => ({ value: stage, label: stage })),
                  ]}
                />
                <FilterMenu
                  label="Source"
                  value={source}
                  onChange={setSource}
                  options={[
                    { value: ALL, label: "Any" },
                    { value: "Inbound", label: "Inbound" },
                    { value: "Outbound", label: "Outbound" },
                  ]}
                />
                {role !== "closer" && (
                  <FilterMenu
                    label="Owner"
                    value={owner}
                    onChange={setOwner}
                    options={[
                      { value: ALL, label: "Anyone" },
                      ...sellers.map((person) => ({
                        value: person.id,
                        label: person.name,
                      })),
                    ]}
                  />
                )}
              </div>
            )}
          </div>
          <TabsContent value="list">
            <Panel flush>
              <DataTable
                label="Leads"
                rows={filtered}
                columns={COLUMNS}
                rowKey={(lead) => lead.id}
                onOpen={(lead) => go(`lead-${lead.id}`)}
                noMatch={{
                  text: "No lead fits those filters.",
                  onClear: clear,
                }}
              />
            </Panel>
          </TabsContent>
          <TabsContent value="board">
            <Board leads={filtered} />
          </TabsContent>
          <TabsContent value="territories">
            <Territories />
          </TabsContent>
        </Tabs>
      </Screen>
      <LeadSheet lead={leads.find((lead) => lead.id === route?.id)} />
      <LeadFormDialog />
      <ImportDialog
        open={dialog === "import"}
        onOpenChange={(value) => !value && setDialog(null)}
      />
      <ExportDialog
        open={dialog === "export"}
        onOpenChange={(value) => !value && setDialog(null)}
        leads={filtered}
      />
    </>
  );
}
