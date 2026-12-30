"use client";

import { useState } from "react";
import Button from "@/components/_ui/button";
import Field from "@/components/_ui/field";
import { Textarea } from "@/components/_ui/textarea";
import { plural } from "@/lib/vela/format";
import { NOTE_MIN_LENGTH } from "@/lib/vela/rules";

type PlanFormProps = {
  id: string;
  label: string;
  hint: string;
  starter: string;
  saved: string;
  cta: string;
  onSave: (text: string) => void;
};

export default function PlanForm({
  id,
  label,
  hint,
  starter,
  saved,
  cta,
  onSave,
}: PlanFormProps) {
  const [text, setText] = useState(saved);
  const left = NOTE_MIN_LENGTH - text.trim().length;
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (left <= 0) onSave(text.trim());
      }}
    >
      <Field
        label={label}
        htmlFor={id}
        hint={
          left > 0 && text
            ? `${plural(left, "more letter")} so it says something useful`
            : hint
        }
        trailing={
          !text && (
            <Button
              variant="link"
              size="none"
              className="text-[13px]"
              onClick={() => setText(starter)}
            >
              Start from a draft
            </Button>
          )
        }
      >
        <Textarea
          id={id}
          rows={4}
          aria-describedby={`${id}-hint`}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
      </Field>
      <Button
        variant="secondary"
        type="submit"
        className="self-start"
        disabled={left > 0 || text.trim() === saved}
      >
        {cta}
      </Button>
    </form>
  );
}
