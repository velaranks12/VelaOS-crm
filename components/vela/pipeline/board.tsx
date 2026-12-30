"use client";

import { useState } from "react";
import Button from "@/components/_ui/button";
import { OPEN_STAGES, type Lead, type Stage } from "@/data/vela";
import { go } from "@/hooks/use-route";
import { money } from "@/lib/vela/format";
import { leadUrgency } from "@/lib/vela/rules";
import { cn } from "@/lib/utils";
import { moveLead, useVela } from "@/stores/vela-store";
import { Initials } from "../shared/person";
import Pick from "../shared/pick";
import { StatusDot } from "../shared/status-tag";

export default function Board({ leads }: { leads: Lead[] }) {
  const people = useVela((state) => state.data.people);
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<Stage | null>(null);

  return (
    <div
      role="group"
      aria-label="Leads by stage"
      className="-mx-4 overflow-x-auto px-4 pb-3 sm:-mx-6 sm:px-6"
    >
      <div className="flex min-w-max gap-3">
        {OPEN_STAGES.map((stage) => {
          const items = leads.filter((lead) => lead.stage === stage);
          return (
            <section
              key={stage}
              aria-label={stage}
              className={cn(
                "border-border flex w-66 shrink-0 flex-col rounded-xl border transition-colors duration-150",
                over === stage ? "bg-muted" : "panel-ground",
              )}
              onDragOver={(event) => {
                event.preventDefault();
                setOver(stage);
              }}
              onDragLeave={() => setOver(null)}
              onDrop={() => {
                if (dragging) moveLead(dragging, stage);
                setDragging(null);
                setOver(null);
              }}
            >
              <div className="flex items-baseline justify-between gap-2 px-4 pt-4 pb-3">
                <h3>{stage}</h3>
                <span className="caption-style text-subtle">
                  {items.length
                    ? money(items.reduce((sum, lead) => sum + lead.monthly, 0))
                    : "Empty"}
                </span>
              </div>
              <ul className="divide-border border-border divide-y border-t">
                {items.map((lead) => {
                  const urgency = leadUrgency(lead);
                  const owner = people.find((item) => item.id === lead.ownerId);
                  return (
                    <li
                      key={lead.id}
                      draggable
                      onDragStart={() => setDragging(lead.id)}
                      onDragEnd={() => {
                        setDragging(null);
                        setOver(null);
                      }}
                      className={cn(
                        "flex cursor-grab flex-col gap-2.5 px-4 py-3.5",
                        dragging === lead.id && "opacity-50",
                      )}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <Button
                          variant="link"
                          size="none"
                          className="block min-w-0 truncate leading-[1.4] no-underline hover:underline"
                          onClick={() => go(`lead-${lead.id}`)}
                        >
                          {lead.company}
                        </Button>
                        <Initials name={owner?.name ?? ""} />
                      </span>
                      <span className="caption-style text-subtle flex items-center gap-2">
                        <StatusDot status={urgency.status} />
                        {urgency.reason}
                      </span>
                      <span className="flex items-center justify-between gap-2">
                        <span className="font-semibold">
                          {money(lead.monthly)}
                        </span>
                        <Pick
                          label={`Move ${lead.company} to`}
                          value={lead.stage}
                          options={[...OPEN_STAGES]}
                          className="text-subtle h-8 w-40 border-transparent bg-transparent text-[13px]"
                          onChange={(next) => moveLead(lead.id, next as Stage)}
                        />
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
