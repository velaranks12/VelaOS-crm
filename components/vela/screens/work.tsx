"use client";

import { useState, type FormEvent } from "react";
import FilterMenu from "@/components/_common/filter-menu";
import Button from "@/components/_ui/button";
import { Checkbox } from "@/components/_ui/checkbox";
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/_ui/tabs";
import type { Gate, Task } from "@/data/vela";
import { go, useRoute } from "@/hooks/use-route";
import { canApprove, visibleTasks } from "@/lib/vela/access";
import { dueLabel, plural } from "@/lib/vela/format";
import { weekTasks } from "@/lib/vela/rules";
import { cn } from "@/lib/utils";
import {
  addTask,
  decideGate,
  setBlocked,
  startTimer,
  stopTimer,
  toggleTask,
  useVela,
} from "@/stores/vela-store";
import PlusIcon from "@/public/assets/images/_common/plus.svg";
import CheckIcon from "@/public/assets/images/vela/check.svg";
import AlertIcon from "@/public/assets/images/vela/alert.svg";
import PauseIcon from "@/public/assets/images/vela/pause.svg";
import PlayIcon from "@/public/assets/images/vela/play.svg";
import Panel from "../shared/panel";
import PersonChip from "../shared/person";
import Pick from "../shared/pick";
import { LiveClock } from "../shared/running-timer";
import Screen from "../shared/screen";
import StatusTag from "../shared/status-tag";

const ALL = "all";

const GROUPS: { label: string; test: (task: Task) => boolean }[] = [
  { label: "Late", test: (task) => task.dueIn < 0 && task.status !== "Done" },
  {
    label: "Today",
    test: (task) => task.dueIn === 0 && task.status !== "Done",
  },
  {
    label: "Coming up",
    test: (task) => task.dueIn > 0 && task.status !== "Done",
  },
  { label: "Done this week", test: (task) => task.status === "Done" },
];

function StuckDialog({
  task,
  onClose,
}: {
  task: Task | null;
  onClose: () => void;
}) {
  const [reason, setReason] = useState("");
  return (
    <Dialog open={!!task} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (task && reason.trim()) {
              setBlocked(task.id, reason.trim());
              setReason("");
              onClose();
            }
          }}
        >
          <DialogHeader>
            <DialogTitle>What are you waiting for?</DialogTitle>
            <DialogDescription>
              {task?.title}. It moves to the top of the operations list.
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 py-5">
            <Field label="Waiting for" htmlFor="stuck-reason">
              <Input
                id="stuck-reason"
                placeholder="Waiting for the hosting login"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
            </Field>
          </div>
          <DialogFooter>
            <Button variant="ghost" size="md" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              type="submit"
              disabled={!reason.trim()}
            >
              Mark as stuck
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function TaskRow({
  task,
  showOwner,
  onStuck,
}: {
  task: Task;
  showOwner: boolean;
  onStuck: (task: Task) => void;
}) {
  const client = useVela((state) =>
    state.data.clients.find((item) => item.id === task.clientId),
  );
  const running = useVela((state) => state.timer?.taskId === task.id);
  const done = task.status === "Done";
  const blocked = task.status === "Blocked";
  return (
    <li className="flex items-start gap-3 px-5 py-3.5">
      <Checkbox
        aria-label={`${done ? "Reopen" : "Finish"}: ${task.title}`}
        className="mt-1"
        checked={done}
        onCheckedChange={() => toggleTask(task.id)}
      />
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-5 gap-y-2">
        <div className="flex min-w-0 grow basis-56 flex-col gap-1">
          <span
            className={cn("font-medium", done && "text-subtle line-through")}
          >
            {task.title}
          </span>
          <span className="caption-style text-subtle">
            {client?.company ?? "Vela Ranks"}, about{" "}
            {plural(task.hours, "hour")}
          </span>
          {blocked && (
            <span className="text-status-warning-text flex items-center gap-1.5">
              <AlertIcon aria-hidden className="size-4" />
              {task.blockedBy}
            </span>
          )}
        </div>
        {showOwner && (
          <PersonChip id={task.ownerId} className="caption-style md:w-36" />
        )}
        {!done && (
          <span
            className={cn(
              "caption-style md:w-22",
              task.dueIn < 0
                ? "text-status-critical-text font-semibold"
                : "text-subtle",
            )}
          >
            {dueLabel(task.dueIn)}
          </span>
        )}
        <div className="flex items-center gap-1.5">
          <span className="w-15 text-right">
            <LiveClock taskId={task.id} />
          </span>
          {!done && (
            <>
              <Button
                variant={running ? "secondary" : "ghost"}
                size="icon-sm"
                aria-label={`${running ? "Stop" : "Start"} the timer: ${task.title}`}
                onClick={() => (running ? stopTimer() : startTimer(task.id))}
              >
                {running ? (
                  <PauseIcon aria-hidden className="size-4" />
                ) : (
                  <PlayIcon aria-hidden className="size-4" />
                )}
              </Button>
              <Button
                variant="ghost"
                aria-label={`${blocked ? "Clear" : "Stuck"}: ${task.title}`}
                onClick={() =>
                  blocked ? setBlocked(task.id, "") : onStuck(task)
                }
              >
                {blocked ? "Clear" : "Stuck"}
              </Button>
            </>
          )}
        </div>
      </div>
    </li>
  );
}

function TaskForm({ onClose }: { onClose: () => void }) {
  const data = useVela((state) => state.data);
  const viewer = useVela((state) => state.viewer);
  const team = data.people.filter((person) => person.role !== "closer");
  const [title, setTitle] = useState("");
  const [clientId, setClientId] = useState("none");
  const [ownerId, setOwnerId] = useState(viewer.personId);
  const [dueIn, setDueIn] = useState("1");
  const [hours, setHours] = useState("1");
  const [tried, setTried] = useState(false);
  const error = tried && !title.trim() ? "Say what needs doing" : undefined;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) {
      setTried(true);
      document.getElementById("task-title")?.focus();
      return;
    }
    addTask({
      title: title.trim(),
      clientId: clientId === "none" ? null : clientId,
      ownerId,
      dueIn: Number(dueIn),
      hours: Number(hours),
    });
    onClose();
  }

  return (
    <form noValidate onSubmit={submit}>
      <DialogHeader>
        <DialogTitle>Add a task</DialogTitle>
        <DialogDescription>
          Every task has one owner and one due date.
        </DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 px-6 py-5 sm:grid-cols-2">
        <Field
          label="What needs doing?"
          htmlFor="task-title"
          required
          error={error}
          className="sm:col-span-2"
        >
          <Input
            id="task-title"
            autoComplete="off"
            aria-invalid={!!error}
            aria-describedby={error ? "task-title-error" : undefined}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </Field>
        <Field label="Client" htmlFor="task-client">
          <Pick
            id="task-client"
            label="Client"
            value={clientId}
            options={[
              { value: "none", label: "Vela Ranks" },
              ...data.clients.map((client) => ({
                value: client.id,
                label: client.company,
              })),
            ]}
            onChange={setClientId}
          />
        </Field>
        <Field label="Owner" htmlFor="task-owner">
          <Pick
            id="task-owner"
            label="Owner"
            value={ownerId}
            options={team.map((person) => ({
              value: person.id,
              label: person.name,
            }))}
            onChange={setOwnerId}
          />
        </Field>
        <Field label="Due" htmlFor="task-due">
          <Pick
            id="task-due"
            label="Due"
            value={dueIn}
            options={[
              { value: "0", label: "Today" },
              { value: "1", label: "Tomorrow" },
              { value: "3", label: "In 3 days" },
              { value: "7", label: "In a week" },
            ]}
            onChange={setDueIn}
          />
        </Field>
        <Field label="How long?" htmlFor="task-hours">
          <Pick
            id="task-hours"
            label="How long?"
            value={hours}
            options={[
              { value: "0.5", label: "30 minutes" },
              { value: "1", label: "1 hour" },
              { value: "2", label: "2 hours" },
              { value: "4", label: "Half a day" },
              { value: "8", label: "A day" },
            ]}
            onChange={setHours}
          />
        </Field>
      </div>
      <DialogFooter>
        <Button variant="ghost" size="md" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="primary" size="md" type="submit">
          Save task
        </Button>
      </DialogFooter>
    </form>
  );
}

function GateCard({ gate }: { gate: Gate }) {
  const client = useVela((state) =>
    state.data.clients.find((item) => item.id === gate.clientId),
  );
  const role = useVela((state) => state.viewer.role);
  const [note, setNote] = useState("");
  const missing = gate.checks.filter((check) => !check.ok);
  const waiting = gate.status === "Waiting";
  return (
    <Panel
      title={`${gate.name}: ${client?.company ?? "Client"}`}
      note={<PersonChip id={gate.byId} />}
      action={
        waiting ? (
          <StatusTag status={gate.waitingHours > 24 ? "warning" : "neutral"}>
            Waiting {plural(gate.waitingHours, "hour")}
          </StatusTag>
        ) : (
          <StatusTag status={gate.status === "Approved" ? "good" : "warning"}>
            {gate.status}
          </StatusTag>
        )
      }
    >
      <div className="flex flex-col gap-4">
        <ul className="divide-border divide-y">
          {gate.checks.map((check) => (
            <li
              key={check.label}
              className="flex items-center gap-2.5 py-2.5 first:pt-0"
            >
              {check.ok ? (
                <CheckIcon aria-hidden className="text-status-good size-4" />
              ) : (
                <AlertIcon aria-hidden className="text-status-warning size-4" />
              )}
              <span className="flex-1">{check.label}</span>
              <span className="caption-style text-subtle">
                {check.ok ? "Passed" : "Not yet"}
              </span>
            </li>
          ))}
        </ul>
        {waiting && canApprove(role) && (
          <>
            <Field
              label="Note"
              htmlFor={`gate-${gate.id}`}
              hint={
                missing.length
                  ? "Some checks are still open. Send it back and say what is missing."
                  : "Needed only if you send it back."
              }
            >
              <Input
                id={`gate-${gate.id}`}
                value={note}
                aria-describedby={`gate-${gate.id}-hint`}
                onChange={(event) => setNote(event.target.value)}
              />
            </Field>
            <div className="flex gap-2">
              <Button
                variant={missing.length ? "secondary" : "primary"}
                size="md"
                disabled={missing.length > 0}
                onClick={() => decideGate(gate.id, "Approved", note)}
              >
                Approve
              </Button>
              <Button
                variant="secondary"
                size="md"
                disabled={!note.trim()}
                onClick={() => decideGate(gate.id, "Sent back", note.trim())}
              >
                Send back
              </Button>
            </div>
          </>
        )}
        {waiting && !canApprove(role) && (
          <p className="text-subtle">Operations will answer this one.</p>
        )}
        {gate.note && !waiting && <p className="text-subtle">{gate.note}</p>}
      </div>
    </Panel>
  );
}

export default function Work() {
  const route = useRoute();
  const data = useVela((state) => state.data);
  const formOpen = useVela((state) => state.taskFormOpen);
  const { role, personId } = useVela((state) => state.viewer);
  const [owner, setOwner] = useState(ALL);
  const [stuck, setStuck] = useState<Task | null>(null);
  const solo = role === "delivery";
  const mine = visibleTasks(data.tasks, role, personId);
  const tasks = mine
    .filter((task) => owner === ALL || task.ownerId === owner)
    .sort((a, b) => a.dueIn - b.dueIn);
  const gates = solo
    ? data.gates.filter((gate) => gate.byId === personId)
    : data.gates;
  const waiting = gates.filter((gate) => gate.status === "Waiting");
  const late = mine.filter(GROUPS[0].test);
  const today = mine.filter(GROUPS[1].test);
  const week = weekTasks(data.tasks, solo ? personId : undefined);
  const setForm = (taskFormOpen: boolean) => useVela.setState({ taskFormOpen });
  const tab = route?.tab === "approvals" ? "approvals" : "tasks";
  const add = (
    <Button variant="primary" size="md" onClick={() => setForm(true)}>
      <PlusIcon aria-hidden className="size-4" />
      Add a task
    </Button>
  );

  return (
    <>
      <Screen
        title={solo ? "Your work" : "Work"}
        summary={`${late.length ? `${plural(late.length, "task")} ${late.length === 1 ? "is" : "are"} late` : "Nothing is late"} and ${today.length ? `${plural(today.length, "task")} ${today.length === 1 ? "is" : "are"} due today` : "nothing is due today"}.`}
        figures={[
          { label: "Done this week", value: `${week.done} of ${week.due}` },
          { label: "Late", value: String(late.length) },
          { label: "Waiting for approval", value: String(waiting.length) },
        ]}
        actions={add}
        isEmpty={!mine.length}
        empty={{
          title: "No tasks yet",
          body: "Add the first one, give it an owner and a due date, and start the timer when you begin.",
          action: add,
        }}
      >
        <Tabs
          value={tab}
          onValueChange={(value) =>
            go(value === "approvals" ? "approvals" : "work")
          }
          className="gap-5"
        >
          <div className="border-border flex items-center justify-between gap-4 border-b">
            <TabsList>
              <TabsTrigger value="tasks">Tasks</TabsTrigger>
              <TabsTrigger value="approvals">
                Approvals ({waiting.length})
              </TabsTrigger>
            </TabsList>
            {!solo && tab === "tasks" && (
              <FilterMenu
                label="Owner"
                align="end"
                value={owner}
                onChange={setOwner}
                options={[
                  { value: ALL, label: "Anyone" },
                  ...data.people
                    .filter((person) =>
                      mine.some((task) => task.ownerId === person.id),
                    )
                    .map((person) => ({
                      value: person.id,
                      label: person.name,
                    })),
                ]}
              />
            )}
          </div>
          <TabsContent value="tasks" className="flex flex-col gap-5">
            {GROUPS.map((group) => {
              const rows = tasks.filter(group.test);
              if (!rows.length) return null;
              return (
                <Panel
                  key={group.label}
                  title={group.label}
                  note={plural(rows.length, "task")}
                  flush
                >
                  <ul className="divide-border divide-y">
                    {rows.map((task) => (
                      <TaskRow
                        key={task.id}
                        task={task}
                        showOwner={!solo}
                        onStuck={setStuck}
                      />
                    ))}
                  </ul>
                </Panel>
              );
            })}
          </TabsContent>
          <TabsContent value="approvals">
            {gates.length ? (
              <div className="grid items-start gap-5 md:grid-cols-2">
                {gates.map((gate) => (
                  <GateCard key={gate.id} gate={gate} />
                ))}
              </div>
            ) : (
              <Panel>
                <p className="text-subtle">
                  Nothing of yours is waiting for approval.
                </p>
              </Panel>
            )}
          </TabsContent>
        </Tabs>
      </Screen>
      <StuckDialog task={stuck} onClose={() => setStuck(null)} />
      <Dialog open={formOpen} onOpenChange={setForm}>
        <DialogContent className="max-w-[520px]">
          <TaskForm onClose={() => setForm(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
