"use client";

import { useState, type FormEvent } from "react";
import Button from "@/components/_ui/button";
import Field from "@/components/_ui/field";
import { Input } from "@/components/_ui/input";
import type { Settings } from "@/data/vela";
import { money } from "@/lib/vela/format";
import { commission } from "@/lib/vela/rules";
import {
  resetData,
  saveSettings,
  setLook,
  useVela,
  type Look,
  type Preview,
} from "@/stores/vela-store";
import Panel from "../shared/panel";
import Pick from "../shared/pick";
import Screen from "../shared/screen";

const WEIGHTS = [
  { key: "onTime", label: "Tasks done on time" },
  { key: "clientHealth", label: "Client health" },
  { key: "gates", label: "Quick approvals" },
  { key: "automations", label: "Automations working" },
] as const;

const LOOKS = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
];

function SettingsForm({ settings }: { settings: Settings }) {
  const clients = useVela((state) => state.data.clients);
  const closers = useVela((state) => state.data.closers);
  const people = useVela((state) => state.data.people);
  const [form, setForm] = useState(settings);
  const change = (patch: Partial<Settings>) =>
    setForm((current) => ({ ...current, ...patch }));
  const number = (value: string) => Number(value.replace(/[^0-9.]/g, "")) || 0;
  const total = Object.values(form.weights).reduce(
    (sum, value) => sum + value,
    0,
  );
  const rateError = (value: number) =>
    value > 50 ? "That is more than half. Check the number." : undefined;
  const bad =
    total !== 100 ||
    form.inboundRate > 50 ||
    form.outboundRate > 50 ||
    form.goal <= 0;
  const changed = JSON.stringify(form) !== JSON.stringify(settings);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!bad) saveSettings(form);
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      <Panel
        title="Commission"
        note="Change any of these and the scoreboard follows."
      >
        <div className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="They came to us, percent"
              htmlFor="rate-in"
              error={rateError(form.inboundRate)}
            >
              <Input
                id="rate-in"
                inputMode="decimal"
                value={form.inboundRate}
                onChange={(event) =>
                  change({ inboundRate: number(event.target.value) })
                }
              />
            </Field>
            <Field
              label="We went to them, percent"
              htmlFor="rate-out"
              error={rateError(form.outboundRate)}
            >
              <Input
                id="rate-out"
                inputMode="decimal"
                value={form.outboundRate}
                onChange={(event) =>
                  change({ outboundRate: number(event.target.value) })
                }
              />
            </Field>
            <Field label="Paid on" htmlFor="basis">
              <Pick
                id="basis"
                label="Paid on"
                value={form.basis}
                options={["First month only", "First 12 months"]}
                onChange={(basis) =>
                  change({ basis: basis as Settings["basis"] })
                }
              />
            </Field>
            <Field
              label="Guaranteed monthly amount, dollars"
              htmlFor="draw"
              hint="They get this or their commission, whichever is higher"
            >
              <Input
                id="draw"
                inputMode="numeric"
                aria-describedby="draw-hint"
                value={form.draw}
                onChange={(event) =>
                  change({ draw: number(event.target.value) })
                }
              />
            </Field>
          </div>
          <dl className="divide-border border-border divide-y border-t">
            {closers.map((closer) => {
              const pay = commission(closer.personId, clients, form);
              return (
                <div
                  key={closer.personId}
                  className="flex justify-between gap-4 pt-3 pb-3 last:pb-0"
                >
                  <dt className="text-subtle">
                    {
                      people.find((person) => person.id === closer.personId)
                        ?.name
                    }
                    , {money(pay.earned)} commission
                  </dt>
                  <dd className="font-bold">Paid {money(pay.paid)}</dd>
                </div>
              );
            })}
          </dl>
        </div>
      </Panel>
      <Panel title="Goal" note="Fills the orb on your Today screen.">
        <Field
          label="Monthly income goal, dollars"
          htmlFor="goal"
          className="max-w-xs"
          error={form.goal > 0 ? undefined : "Add a goal above zero"}
        >
          <Input
            id="goal"
            inputMode="numeric"
            value={form.goal}
            onChange={(event) => change({ goal: number(event.target.value) })}
          />
        </Field>
      </Panel>
      <Panel
        title="Ops score"
        note="How much each part counts. They add up to 100."
      >
        <div className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {WEIGHTS.map((weight) => (
              <Field
                key={weight.key}
                label={weight.label}
                htmlFor={`weight-${weight.key}`}
              >
                <Input
                  id={`weight-${weight.key}`}
                  inputMode="numeric"
                  value={form.weights[weight.key]}
                  onChange={(event) =>
                    change({
                      weights: {
                        ...form.weights,
                        [weight.key]: number(event.target.value),
                      },
                    })
                  }
                />
              </Field>
            ))}
          </div>
          <p
            aria-live="polite"
            className={total === 100 ? "text-subtle" : "text-status-critical"}
          >
            {total === 100
              ? "Adds up to 100."
              : `Adds up to ${total}. Make it 100 to save.`}
          </p>
        </div>
      </Panel>
      <Button
        variant="primary"
        size="md"
        type="submit"
        className="self-start"
        disabled={bad || !changed}
      >
        Save settings
      </Button>
    </form>
  );
}

export default function Setup() {
  const settings = useVela((state) => state.data.settings);
  const teamLook = useVela((state) => state.teamLook);
  const portalLook = useVela((state) => state.portalLook);
  const preview = useVela((state) => state.preview);

  return (
    <Screen
      title="Settings"
      summary="The rules behind the numbers. Nothing here is hidden in code."
      empty={{
        title: "No settings yet",
        body: "Start with your monthly goal.",
      }}
    >
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <SettingsForm key={JSON.stringify(settings)} settings={settings} />
        <div className="flex flex-col gap-5">
          <Panel title="Colors">
            <div className="flex flex-col gap-4">
              <Field label="For the team" htmlFor="look-team">
                <Pick
                  id="look-team"
                  label="For the team"
                  value={teamLook}
                  options={LOOKS}
                  onChange={(value) => setLook("team", value as Look)}
                />
              </Field>
              <Field label="For clients" htmlFor="look-portal">
                <Pick
                  id="look-portal"
                  label="For clients"
                  value={portalLook}
                  options={LOOKS}
                  onChange={(value) => setLook("portal", value as Look)}
                />
              </Field>
            </div>
          </Panel>
          <Panel
            title="Prototype tools"
            note="Sample data lives in this tab. Reloading the page starts over."
          >
            <div className="flex flex-col gap-4">
              <Field
                label="Show every screen as"
                htmlFor="preview"
                hint="Pick one, then open any screen. A small bar brings the data back."
              >
                <Pick
                  id="preview"
                  label="Show every screen as"
                  value={preview}
                  options={[
                    { value: "ready", label: "Full of sample data" },
                    { value: "loading", label: "Loading" },
                    { value: "empty", label: "Empty" },
                    { value: "error", label: "Failed to load" },
                  ]}
                  onChange={(value) =>
                    useVela.setState({ preview: value as Preview })
                  }
                />
              </Field>
              <Button
                variant="secondary"
                className="self-start"
                onClick={resetData}
              >
                Reset sample data
              </Button>
            </div>
          </Panel>
        </div>
      </div>
    </Screen>
  );
}
