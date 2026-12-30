"use client";

import { useState, type FormEvent } from "react";
import Button from "@/components/_ui/button";
import Field from "@/components/_ui/field";
import { Input } from "@/components/_ui/input";
import type { Client } from "@/data/vela";
import { captureBaseline } from "@/stores/vela-store";
import CheckIcon from "@/public/assets/images/vela/check.svg";

const SAMPLE_GRID = [
  18, 16, 15, 17, 20, 15, 12, 9, 12, 18, 14, 9, 7, 11, 16, 16, 13, 10, 13, 19,
  20, 17, 15, 18, 20,
];

const FIELDS = [
  { key: "views", label: "Google profile views", max: 1000000 },
  { key: "calls", label: "Calls last month", max: 100000 },
  { key: "reviews", label: "Google reviews", max: 100000 },
  { key: "rating", label: "Star rating", max: 5 },
  { key: "aiMentions", label: "Times AI answers named them", max: 1000 },
] as const;

type Key = (typeof FIELDS)[number]["key"];

export default function BaselineForm({ client }: { client: Client }) {
  const [form, setForm] = useState<Record<Key, string>>({
    views: "",
    calls: "",
    reviews: "",
    rating: "",
    aiMentions: "",
  });
  const [shot, setShot] = useState(false);
  const [ranks, setRanks] = useState(false);
  const [tried, setTried] = useState(false);

  const problem = (key: Key, max: number) => {
    const value = Number(form[key]);
    if (form[key].trim() === "") return "Add a number. Zero is fine.";
    if (!Number.isFinite(value) || value < 0 || value > max) {
      return `Use a number from 0 to ${max.toLocaleString("en-US")}`;
    }
    return "";
  };

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const bad = FIELDS.find((field) => problem(field.key, field.max));
    if (bad || !shot || !ranks) {
      setTried(true);
      document
        .getElementById(
          bad ? `base-${bad.key}` : shot ? "base-ranks" : "base-shot",
        )
        ?.focus();
      return;
    }
    captureBaseline(client.id, {
      views: Number(form.views),
      calls: Number(form.calls),
      reviews: Number(form.reviews),
      rating: Number(form.rating),
      aiMentions: Number(form.aiMentions),
      grid: SAMPLE_GRID,
    });
  }

  const parts = [
    {
      id: "base-shot",
      done: shot,
      set: setShot,
      label: "Website picture",
      cta: "Take the picture",
      ready: "Picture saved",
    },
    {
      id: "base-ranks",
      done: ranks,
      set: setRanks,
      label: "Google Maps spots",
      cta: "Check 25 spots",
      ready: "25 spots saved",
    },
  ];

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      <ul className="divide-border border-border divide-y rounded-lg border">
        {parts.map((part) => (
          <li
            key={part.id}
            className="flex items-center justify-between gap-3 p-3 pl-4"
          >
            <span className="flex flex-col gap-0.5">
              <span>{part.label}</span>
              {tried && !part.done && (
                <span
                  role="alert"
                  className="caption-style text-status-critical"
                >
                  Still needed
                </span>
              )}
            </span>
            <Button
              id={part.id}
              variant="secondary"
              aria-pressed={part.done}
              onClick={() => part.set(!part.done)}
            >
              {part.done && <CheckIcon aria-hidden className="size-3.5" />}
              {part.done ? part.ready : part.cta}
            </Button>
          </li>
        ))}
      </ul>
      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map((field) => {
          const error = tried ? problem(field.key, field.max) : "";
          return (
            <Field
              key={field.key}
              label={field.label}
              htmlFor={`base-${field.key}`}
              required
              error={error || undefined}
            >
              <Input
                id={`base-${field.key}`}
                inputMode="decimal"
                aria-invalid={!!error}
                aria-describedby={error ? `base-${field.key}-error` : undefined}
                value={form[field.key]}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    [field.key]: event.target.value,
                  }))
                }
              />
            </Field>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" size="md" type="submit">
          Save starting point
        </Button>
        <Button
          variant="ghost"
          size="md"
          onClick={() => {
            setShot(true);
            setRanks(true);
            setForm({
              views: "860",
              calls: "14",
              reviews: "27",
              rating: "4.4",
              aiMentions: "0",
            });
          }}
        >
          Fill with sample numbers
        </Button>
      </div>
    </form>
  );
}
