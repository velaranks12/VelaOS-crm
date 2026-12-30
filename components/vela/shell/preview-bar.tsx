"use client";

import Button from "@/components/_ui/button";
import { useVela } from "@/stores/vela-store";

const NAMES = {
  loading: "loading",
  empty: "empty",
  error: "failed to load",
  ready: "",
};

export default function PreviewBar() {
  const preview = useVela((state) => state.preview);
  if (preview === "ready") return null;
  return (
    <div className="border-line-strong bg-popover text-popover-foreground shadow-overlay fixed top-20 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full border py-1.5 pr-1.5 pl-5 whitespace-nowrap">
      <span>Showing: {NAMES[preview]}</span>
      <Button
        variant="muted"
        onClick={() => useVela.setState({ preview: "ready" })}
      >
        Show sample data
      </Button>
    </div>
  );
}
