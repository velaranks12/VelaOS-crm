"use client";

import { useState } from "react";
import Button from "@/components/_ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/_ui/dialog";
import Field from "@/components/_ui/field";
import { Input } from "@/components/_ui/input";
import { Sheet, SheetContent, SheetTitle } from "@/components/_ui/sheet";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/_ui/tabs";
import { Textarea } from "@/components/_ui/textarea";
import { OPEN_STAGES, type Lead, type Stage } from "@/data/vela";
import { go } from "@/hooks/use-route";
import { canOpen } from "@/lib/vela/access";
import { OBJECTIONS, leadDraft } from "@/lib/vela/drafts";
import { agoLabel, channelWords, listWords, money } from "@/lib/vela/format";
import {
  STAGE_CHANCE,
  isOpen,
  leadUrgency,
  openAreas,
  territoryHolder,
} from "@/lib/vela/rules";
import {
  logCall,
  markPaid,
  moveLead,
  setNextStep,
  useVela,
} from "@/stores/vela-store";
import XIcon from "@/public/assets/images/companies/detail/x.svg";
import MessageDraft from "../shared/message-draft";
import PersonChip from "../shared/person";
import Pick from "../shared/pick";
import StatusTag from "../shared/status-tag";

const LOST_REASONS = [
  "Price was too high",
  "Went with someone else",
  "Stopped answering",
  "Not a good fit",
];

function CallForm({ lead }: { lead: Lead }) {
  const [note, setNote] = useState("");
  const save = (outcome: "Spoke" | "No answer") => {
    logCall(lead.id, outcome, note);
    setNote("");
  };
  return (
    <div className="flex flex-col gap-3">
      <Field label="Log a call" htmlFor="call-note">
        <Textarea
          id="call-note"
          rows={2}
          placeholder="What did they say?"
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </Field>
      <div className="flex gap-2">
        <Button variant="secondary" onClick={() => save("Spoke")}>
          We spoke
        </Button>
        <Button variant="secondary" onClick={() => save("No answer")}>
          No answer
        </Button>
      </div>
    </div>
  );
}

function StepForm({ lead }: { lead: Lead }) {
  const [step, setStep] = useState(lead.nextStep);
  const [when, setWhen] = useState("1");
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (step.trim()) setNextStep(lead.id, step.trim(), Number(when));
      }}
    >
      <Field label="Next step" htmlFor="next-step">
        <Input
          id="next-step"
          value={step}
          onChange={(event) => setStep(event.target.value)}
        />
      </Field>
      <div className="flex gap-2">
        <Pick
          label="When"
          value={when}
          className="h-8 w-40"
          options={[
            { value: "0", label: "Today" },
            { value: "1", label: "Tomorrow" },
            { value: "3", label: "In 3 days" },
            { value: "7", label: "In a week" },
          ]}
          onChange={setWhen}
        />
        <Button variant="secondary" type="submit" disabled={!step.trim()}>
          Save step
        </Button>
      </div>
    </form>
  );
}

function Detail({ lead }: { lead: Lead }) {
  const clients = useVela((state) => state.data.clients);
  const people = useVela((state) => state.data.people);
  const role = useVela((state) => state.viewer.role);
  const [asking, setAsking] = useState<"paid" | "lost" | null>(null);
  const urgency = leadUrgency(lead);
  const open = isOpen(lead);
  const holder = territoryHolder(clients, lead.trade, lead.area);
  const blocked = holder && holder.id !== lead.id ? holder : undefined;
  const sender =
    people.find((person) => person.id === lead.ownerId)?.name ?? "Us";
  const facts = [
    ["Phone", lead.phone || "Not added"],
    ["Trade and area", `${lead.trade}, ${lead.area}`],
    ["Came from", `${lead.source}, ${channelWords(lead.channel)}`],
    ["Worth", `${money(lead.monthly)} a month`],
    ["Chance at this stage", `About ${STAGE_CHANCE[lead.stage]}%`],
    ["Last touch", agoLabel(lead.lastTouch)],
  ];

  return (
    <>
      <div className="border-border flex items-start justify-between gap-3 border-b px-6 py-5">
        <div className="flex min-w-0 flex-col gap-2">
          <SheetTitle className="text-[22px] leading-tight font-bold tracking-[-0.02em]">
            {lead.company}
          </SheetTitle>
          <span className="text-subtle flex items-center gap-2">
            {lead.contact}, with <PersonChip id={lead.ownerId} />
          </span>
          <span>
            <StatusTag status={urgency.status}>{urgency.reason}</StatusTag>
          </span>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Close lead"
          onClick={() => go("pipeline")}
        >
          <XIcon aria-hidden className="size-4" />
        </Button>
      </div>
      <Tabs defaultValue="deal" className="min-h-0 flex-1">
        <TabsList className="border-border shrink-0 border-b px-6">
          <TabsTrigger value="deal">Lead</TabsTrigger>
          <TabsTrigger value="message">Message</TabsTrigger>
          <TabsTrigger value="answers">Answers</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
          <TabsContent value="deal" className="flex flex-col gap-6">
            {blocked && (
              <p className="border-status-warning-line bg-status-warning-surface text-status-warning-text rounded-lg border px-3 py-2.5">
                {blocked.company} already has {lead.trade.toLowerCase()} in{" "}
                {lead.area}. Still open:{" "}
                {listWords(openAreas(clients, lead.trade).slice(0, 3))}.
              </p>
            )}
            {lead.need && (
              <div className="flex flex-col gap-1.5">
                <h3>What they need</h3>
                <p>{lead.need}</p>
              </div>
            )}
            <dl className="divide-border divide-y">
              {facts.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-subtle">{label}</dt>
                  <dd className="text-right">{value}</dd>
                </div>
              ))}
            </dl>
            {open && (
              <>
                <Field label="Stage" htmlFor="lead-stage">
                  <Pick
                    id="lead-stage"
                    label="Stage"
                    value={lead.stage}
                    options={[...OPEN_STAGES]}
                    onChange={(stage) => moveLead(lead.id, stage as Stage)}
                  />
                </Field>
                <CallForm lead={lead} />
                <StepForm key={lead.nextStep} lead={lead} />
              </>
            )}
            {lead.stage === "Lost" && (
              <Button
                variant="secondary"
                className="self-start"
                onClick={() => moveLead(lead.id, "Contacted")}
              >
                Open this lead again
              </Button>
            )}
            {lead.stage === "Won" && canOpen(role, "clients") && (
              <Button
                variant="secondary"
                className="self-start"
                onClick={() => go(`client-${lead.id}`)}
              >
                Open the client
              </Button>
            )}
          </TabsContent>
          <TabsContent value="message" className="flex flex-col gap-4">
            <p className="text-subtle">
              A follow up that fits where {lead.contact.split(" ")[0]} is now.
            </p>
            <MessageDraft
              key={lead.stage}
              label="Follow up message"
              draft={leadDraft(lead, sender)}
            />
          </TabsContent>
          <TabsContent value="answers">
            <dl className="divide-border divide-y">
              {OBJECTIONS.map((item) => (
                <div
                  key={item.asks}
                  className="flex flex-col gap-1.5 py-4 first:pt-0"
                >
                  <dt className="font-semibold">{item.asks}</dt>
                  <dd className="text-soft">{item.say}</dd>
                </div>
              ))}
            </dl>
          </TabsContent>
          <TabsContent value="history">
            <ul className="divide-border divide-y">
              {lead.events.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-1 py-3 first:pt-0"
                >
                  <span>{item.text}</span>
                  <span className="caption-style text-subtle">
                    {agoLabel(item.daysAgo)}
                  </span>
                </li>
              ))}
            </ul>
          </TabsContent>
        </div>
      </Tabs>
      {open && (
        <div className="border-border flex items-center justify-between gap-2 border-t px-6 py-4">
          <Button variant="ghost" size="md" onClick={() => setAsking("lost")}>
            Mark as lost
          </Button>
          <Button
            variant="primary"
            size="md"
            disabled={!!blocked}
            onClick={() => setAsking("paid")}
          >
            Mark as paid
          </Button>
        </div>
      )}
      <Dialog
        open={asking === "paid"}
        onOpenChange={(value) => !value && setAsking(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Did {lead.company} pay?</DialogTitle>
            <DialogDescription>
              Saying yes starts four things at once.
            </DialogDescription>
          </DialogHeader>
          <ul className="divide-border divide-y px-6 py-3">
            {[
              "They move from the pipeline to your client list",
              "The setup checklist opens for the team",
              "A 24 hour clock starts to save their starting point",
              `${lead.trade} in ${lead.area} is closed to other companies`,
            ].map((text) => (
              <li key={text} className="py-2.5">
                {text}
              </li>
            ))}
          </ul>
          <DialogFooter>
            <Button variant="ghost" size="md" onClick={() => setAsking(null)}>
              Not yet
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                const id = markPaid(lead.id);
                setAsking(null);
                if (id && canOpen(role, "clients")) go(`client-${id}-setup`);
              }}
            >
              Yes, they paid
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={asking === "lost"}
        onOpenChange={(value) => !value && setAsking(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Why did we lose {lead.company}?</DialogTitle>
            <DialogDescription>
              One tap. It helps us see what keeps happening.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1 p-4">
            {LOST_REASONS.map((reason) => (
              <Button
                key={reason}
                variant="item"
                size="none"
                className="px-3 py-3"
                onClick={() => {
                  moveLead(lead.id, "Lost", reason);
                  setAsking(null);
                }}
              >
                {reason}
              </Button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default function LeadSheet({ lead }: { lead: Lead | undefined }) {
  return (
    <Sheet open={!!lead} onOpenChange={(open) => !open && go("pipeline")}>
      <SheetContent
        aria-describedby={undefined}
        className="bg-popover sm:max-w-[480px]"
      >
        {lead && <Detail key={lead.id} lead={lead} />}
      </SheetContent>
    </Sheet>
  );
}
