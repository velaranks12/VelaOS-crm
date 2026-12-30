"use client";

import { useState } from "react";
import Button from "@/components/_ui/button";
import { Textarea } from "@/components/_ui/textarea";
import { copyText } from "@/lib/vela/copy";
import { notify } from "@/stores/vela-store";
import CopyIcon from "@/public/assets/images/vela/copy.svg";

export default function MessageDraft({
  label,
  draft,
}: {
  label: string;
  draft: string;
}) {
  const [text, setText] = useState(draft);
  return (
    <div className="flex flex-col gap-3">
      <Textarea
        aria-label={label}
        rows={9}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="caption-style text-subtle">
          Written from a template. Read it before you send it.
        </span>
        <Button
          variant="secondary"
          onClick={async () =>
            notify(
              (await copyText(text))
                ? "Message copied"
                : "Copy was blocked. Select the text and copy it yourself.",
            )
          }
        >
          <CopyIcon aria-hidden className="size-4" />
          Copy message
        </Button>
      </div>
    </div>
  );
}
