"use client";

import Button from "@/components/_ui/button";
import type { Lead } from "@/data/vela";
import { cn } from "@/lib/utils";

const CHOICES: { value: Lead["source"]; note: string }[] = [
  { value: "Inbound", note: "They came to us" },
  { value: "Outbound", note: "We went to them" },
];

export default function SourceChoice({
  value,
  error,
  onChange,
}: {
  value: Lead["source"] | "";
  error?: string;
  onChange: (value: Lead["source"]) => void;
}) {
  return (
    <fieldset
      aria-describedby={error ? "lead-source-error" : undefined}
      className="flex flex-col gap-2"
    >
      <legend className="caption-style pb-2">
        Who made the first move?{" "}
        <span aria-hidden className="text-subtle">
          *
        </span>
      </legend>
      <div role="radiogroup" className="grid grid-cols-2 gap-2">
        {CHOICES.map((choice, index) => (
          <Button
            key={choice.value}
            id={index === 0 ? "lead-source" : undefined}
            role="radio"
            aria-checked={value === choice.value}
            variant="item"
            size="none"
            className={cn(
              "flex-col items-start gap-1 border px-3 py-2.5",
              value === choice.value
                ? "border-selected bg-hover"
                : "border-line-strong",
            )}
            onClick={() => onChange(choice.value)}
          >
            <span className="font-semibold">{choice.value}</span>
            <span className="caption-style text-subtle">{choice.note}</span>
          </Button>
        ))}
      </div>
      {error && (
        <span
          id="lead-source-error"
          role="alert"
          className="caption-style text-status-critical"
        >
          {error}
        </span>
      )}
    </fieldset>
  );
}
