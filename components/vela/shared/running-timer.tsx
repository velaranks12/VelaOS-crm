"use client";

import { useEffect, useState } from "react";
import Button from "@/components/_ui/button";
import { clock } from "@/lib/vela/format";
import { stopTimer, useVela } from "@/stores/vela-store";
import PauseIcon from "@/public/assets/images/vela/pause.svg";

export function LiveClock({ taskId }: { taskId: string }) {
  const task = useVela((state) =>
    state.data.tasks.find((item) => item.id === taskId),
  );
  const timer = useVela((state) => state.timer);
  const running = timer?.taskId === taskId;
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (!running) return;
    const tick = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(tick);
  }, [running]);

  const extra =
    running && timer ? Math.max(0, (now - timer.startedAt) / 1000) : 0;
  return (
    <span className="tabular-nums">{clock((task?.seconds ?? 0) + extra)}</span>
  );
}

export default function RunningTimer() {
  const timer = useVela((state) => state.timer);
  const task = useVela((state) =>
    state.data.tasks.find((item) => item.id === state.timer?.taskId),
  );
  if (!timer || !task) return null;
  return (
    <Button
      variant="secondary"
      size="md"
      aria-label={`Stop the timer on ${task.title}`}
      onClick={stopTimer}
    >
      <PauseIcon aria-hidden className="size-4" />
      <span className="hidden max-w-40 truncate font-normal md:inline">
        {task.title}
      </span>
      <LiveClock taskId={task.id} />
    </Button>
  );
}
