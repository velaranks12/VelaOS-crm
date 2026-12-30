"use client";

import { useState, type FormEvent } from "react";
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
import { AREAS, TRADES, type Lead } from "@/data/vela";
import { go } from "@/hooks/use-route";
import { listWords } from "@/lib/vela/format";
import { openAreas, territoryHolder } from "@/lib/vela/rules";
import { addLead, useVela } from "@/stores/vela-store";
import Pick from "../shared/pick";
import SourceChoice from "./source-choice";

const CHANNELS = {
  Inbound: ["Facebook ad", "Google search", "Referral", "Website"],
  Outbound: ["Cold call", "Cold email", "Trade show"],
};

function LeadForm({ onClose }: { onClose: () => void }) {
  const clients = useVela((state) => state.data.clients);
  const people = useVela((state) => state.data.people);
  const viewer = useVela((state) => state.viewer);
  const sellers = people.filter(
    (person) => person.role === "closer" || person.role === "founder",
  );
  const [form, setForm] = useState({
    company: "",
    contact: "",
    phone: "",
    trade: "",
    area: "",
    source: "" as Lead["source"] | "",
    channel: "",
    monthly: "2000",
    need: "",
    ownerId: viewer.role === "closer" ? viewer.personId : "marcus",
  });
  const [tried, setTried] = useState(false);
  const change = (patch: Partial<typeof form>) =>
    setForm((current) => ({ ...current, ...patch }));
  const holder =
    form.trade && form.area
      ? territoryHolder(clients, form.trade, form.area)
      : undefined;
  const errors = {
    company: form.company.trim() ? "" : "Add the company name",
    contact: form.contact.trim() ? "" : "Add who you will talk to",
    phone:
      form.phone.replace(/\D/g, "").length >= 10
        ? ""
        : "Add a phone number with area code",
    trade: form.trade ? "" : "Choose a trade",
    area: form.area ? "" : "Choose an area",
    source: form.source ? "" : "Say if they came to us or we went to them",
    channel: form.channel ? "" : "Choose where it came from",
    monthly: Number(form.monthly) > 0 ? "" : "Add a monthly amount",
  };
  const show = (name: keyof typeof errors) =>
    tried && errors[name] ? errors[name] : undefined;
  const describe = (name: keyof typeof errors) =>
    show(name) ? `lead-${name}-error` : undefined;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const firstError = Object.entries(errors).find(([, text]) => text)?.[0];
    if (firstError || !form.source) {
      setTried(true);
      document.getElementById(`lead-${firstError}`)?.focus();
      return;
    }
    const id = addLead({
      ...form,
      company: form.company.trim(),
      contact: form.contact.trim(),
      source: form.source,
      monthly: Number(form.monthly),
    });
    onClose();
    go(`lead-${id}`);
  }

  return (
    <form onSubmit={submit} noValidate>
      <DialogHeader>
        <DialogTitle>Add a lead</DialogTitle>
        <DialogDescription>
          The reply clock starts as soon as you save.
        </DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 px-6 py-5 sm:grid-cols-2">
        <Field
          label="Company"
          htmlFor="lead-company"
          required
          error={show("company")}
        >
          <Input
            id="lead-company"
            autoComplete="off"
            aria-invalid={!!show("company")}
            aria-describedby={describe("company")}
            value={form.company}
            onChange={(event) => change({ company: event.target.value })}
          />
        </Field>
        <Field
          label="Contact"
          htmlFor="lead-contact"
          required
          error={show("contact")}
        >
          <Input
            id="lead-contact"
            autoComplete="off"
            aria-invalid={!!show("contact")}
            aria-describedby={describe("contact")}
            value={form.contact}
            onChange={(event) => change({ contact: event.target.value })}
          />
        </Field>
        <Field
          label="Phone"
          htmlFor="lead-phone"
          required
          error={show("phone")}
        >
          <Input
            id="lead-phone"
            type="tel"
            autoComplete="off"
            aria-invalid={!!show("phone")}
            aria-describedby={describe("phone")}
            value={form.phone}
            onChange={(event) => change({ phone: event.target.value })}
          />
        </Field>
        <Field
          label="Monthly amount in dollars"
          htmlFor="lead-monthly"
          required
          error={show("monthly")}
        >
          <Input
            id="lead-monthly"
            inputMode="numeric"
            aria-invalid={!!show("monthly")}
            aria-describedby={describe("monthly")}
            value={form.monthly}
            onChange={(event) =>
              change({ monthly: event.target.value.replace(/\D/g, "") })
            }
          />
        </Field>
        <Field
          label="Trade"
          htmlFor="lead-trade"
          required
          error={show("trade")}
        >
          <Pick
            id="lead-trade"
            label="Trade"
            value={form.trade}
            options={TRADES}
            invalid={!!show("trade")}
            onChange={(trade) => change({ trade })}
          />
        </Field>
        <Field label="Area" htmlFor="lead-area" required error={show("area")}>
          <Pick
            id="lead-area"
            label="Area"
            value={form.area}
            options={AREAS}
            invalid={!!show("area")}
            onChange={(area) => change({ area })}
          />
        </Field>
        {holder && (
          <p
            role="alert"
            className="border-status-warning-line bg-status-warning-surface text-status-warning-text rounded-lg border px-3 py-2.5 sm:col-span-2"
          >
            {holder.company} already has {form.trade.toLowerCase()} in{" "}
            {form.area}. You can save this lead, but it cannot become a client
            there. Open areas:{" "}
            {listWords(openAreas(clients, form.trade).slice(0, 3))}.
          </p>
        )}
        <div className="sm:col-span-2">
          <SourceChoice
            value={form.source}
            error={show("source")}
            onChange={(source) => change({ source, channel: "" })}
          />
        </div>
        {form.source && (
          <Field
            label="Where from"
            htmlFor="lead-channel"
            required
            error={show("channel")}
          >
            <Pick
              id="lead-channel"
              label="Where from"
              value={form.channel}
              options={CHANNELS[form.source]}
              invalid={!!show("channel")}
              onChange={(channel) => change({ channel })}
            />
          </Field>
        )}
        <Field label="Owner" htmlFor="lead-owner">
          <Pick
            id="lead-owner"
            label="Owner"
            value={form.ownerId}
            options={sellers.map((person) => ({
              value: person.id,
              label: person.name,
            }))}
            onChange={(ownerId) => change({ ownerId })}
          />
        </Field>
        <Field
          label="What do they need?"
          htmlFor="lead-need"
          hint="In their own words"
          className="sm:col-span-2"
        >
          <Input
            id="lead-need"
            autoComplete="off"
            aria-describedby="lead-need-hint"
            value={form.need}
            onChange={(event) => change({ need: event.target.value })}
          />
        </Field>
      </div>
      <DialogFooter>
        <Button variant="ghost" size="md" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="primary" size="md" type="submit">
          Save lead
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function LeadFormDialog() {
  const open = useVela((state) => state.leadFormOpen);
  const setOpen = (leadFormOpen: boolean) => useVela.setState({ leadFormOpen });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-[600px]">
        <LeadForm onClose={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
