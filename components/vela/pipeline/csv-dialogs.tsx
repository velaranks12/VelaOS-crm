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
import { Textarea } from "@/components/_ui/textarea";
import type { Lead } from "@/data/vela";
import { downloadCsv, toCsv } from "@/lib/csv";
import { copyText } from "@/lib/vela/copy";
import { listWords, plural } from "@/lib/vela/format";
import { LEAD_COLUMNS, SAMPLE_LEADS, readLeads } from "@/lib/vela/leads-csv";
import { importLeads, notify, useVela } from "@/stores/vela-store";

const CAN_DOWNLOAD = process.env.NEXT_PUBLIC_EMBED !== "1";

type Props = { open: boolean; onOpenChange: (open: boolean) => void };

function ImportForm({ onClose }: { onClose: () => void }) {
  const viewer = useVela((state) => state.viewer);
  const [text, setText] = useState("");
  const [problem, setProblem] = useState("");
  const result = text.trim()
    ? readLeads(text, viewer.role === "closer" ? viewer.personId : "marcus")
    : null;

  async function readFile(file: File | undefined) {
    if (!file) return;
    try {
      setText(await file.text());
      setProblem("");
    } catch {
      setProblem(
        "That file could not be read. Save it as a CSV and try again.",
      );
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Import leads</DialogTitle>
        <DialogDescription>
          Use a CSV with these columns: {listWords(LEAD_COLUMNS)}. Every lead
          needs inbound or outbound.
        </DialogDescription>
      </DialogHeader>
      <div className="flex flex-col gap-4 px-6 py-5">
        <Field label="Choose a file" htmlFor="csv-file" error={problem}>
          <input
            id="csv-file"
            type="file"
            accept=".csv,text/csv"
            className="caption-style text-subtle file:border-line-strong file:bg-secondary file:text-foreground w-full file:mr-3 file:h-9 file:cursor-pointer file:rounded-full file:border file:px-4 file:font-semibold"
            onChange={(event) => readFile(event.target.files?.[0])}
          />
        </Field>
        <Field
          label="Or paste the rows"
          htmlFor="csv-text"
          trailing={
            <Button
              variant="link"
              size="none"
              className="text-[13px]"
              onClick={() => setText(SAMPLE_LEADS)}
            >
              Use sample rows
            </Button>
          }
        >
          <Textarea
            id="csv-text"
            rows={5}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </Field>
        <div aria-live="polite">
          {result && result.missing.length > 0 && (
            <p className="text-status-critical">
              The first row is missing: {listWords(result.missing)}.
            </p>
          )}
          {result && !result.missing.length && (
            <div className="flex flex-col gap-2">
              <p>
                {plural(result.ready.length, "lead")} ready to add.
                {result.problems.length > 0 &&
                  ` ${plural(result.problems.length, "row")} will be skipped:`}
              </p>
              {result.problems.length > 0 && (
                <ul className="divide-border border-border divide-y rounded-lg border">
                  {result.problems.slice(0, 6).map((item) => (
                    <li key={item.row} className="caption-style px-3 py-2.5">
                      Row {item.row}, {item.company}: {item.reason}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
      <DialogFooter>
        <Button variant="ghost" size="md" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="primary"
          size="md"
          disabled={!result?.ready.length}
          onClick={() => {
            if (result) importLeads(result.ready);
            onClose();
          }}
        >
          {result?.ready.length
            ? `Add ${plural(result.ready.length, "lead")}`
            : "Add leads"}
        </Button>
      </DialogFooter>
    </>
  );
}

export function ImportDialog({ open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[560px]">
        <ImportForm onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

export function ExportDialog({
  open,
  onOpenChange,
  leads,
}: Props & { leads: Lead[] }) {
  const rows = [
    [...LEAD_COLUMNS, "stage", "next step"],
    ...leads.map((lead) => [
      lead.company,
      lead.contact,
      lead.phone,
      lead.trade,
      lead.area,
      lead.source,
      lead.channel,
      lead.monthly,
      lead.need,
      lead.stage,
      lead.nextStep,
    ]),
  ];
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[560px]">
        <DialogHeader>
          <DialogTitle>Export {plural(leads.length, "lead")}</DialogTitle>
          <DialogDescription>
            Only the leads you can see right now. If the download is blocked
            where you are viewing this, copy the rows instead.
          </DialogDescription>
        </DialogHeader>
        <div className="px-6 py-5">
          <Textarea
            aria-label="Rows to export"
            readOnly
            rows={7}
            value={toCsv(rows)}
          />
        </div>
        <DialogFooter>
          <Button
            variant="secondary"
            size="md"
            onClick={async () => {
              const copied = await copyText(toCsv(rows));
              notify(copied ? "Rows copied" : "Copy was blocked");
            }}
          >
            Copy rows
          </Button>
          {CAN_DOWNLOAD && (
            <Button
              variant="primary"
              size="md"
              onClick={() => downloadCsv("vela-os-leads.csv", rows)}
            >
              Download CSV
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
