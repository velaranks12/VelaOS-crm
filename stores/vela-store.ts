import { create } from "zustand";
import {
  seedData,
  newMilestones,
  newSteps,
  type Baseline,
  type Client,
  type Lead,
  type LeadEvent,
  type Role,
  type Settings,
  type Stage,
  type Task,
  type VelaData,
} from "@/data/vela";
import { channelWords } from "@/lib/vela/format";
import type { LeadInput } from "@/lib/vela/leads-csv";
import { reportLocked, territoryHolder } from "@/lib/vela/rules";

export type Look = "dark" | "light";
export type Preview = "ready" | "loading" | "empty" | "error";
export type Viewer = { role: Role; personId: string; clientId: string };

type Toast = { id: number; text: string; undo: VelaData | null };
type Timer = { taskId: string; startedAt: number };

type VelaState = {
  data: VelaData;
  viewer: Viewer;
  teamLook: Look;
  portalLook: Look;
  preview: Preview;
  toast: Toast | null;
  timer: Timer | null;
  commandOpen: boolean;
  leadFormOpen: boolean;
  taskFormOpen: boolean;
};

const LOOK_KEY = "vela-os-look";

function savedLook(name: "team" | "portal", fallback: Look): Look {
  try {
    const value = localStorage.getItem(`${LOOK_KEY}-${name}`);
    return value === "dark" || value === "light" ? value : fallback;
  } catch {
    return fallback;
  }
}

export const useVela = create<VelaState>(() => ({
  data: seedData(),
  viewer: { role: "founder", personId: "adam", clientId: "ridgeline" },
  teamLook: savedLook("team", "dark"),
  portalLook: savedLook("portal", "light"),
  preview: "ready",
  toast: null,
  timer: null,
  commandOpen: false,
  leadFormOpen: false,
  taskFormOpen: false,
}));

const set = useVela.setState;
const get = useVela.getState;

let counter = 0;

function nextId(prefix: string) {
  counter += 1;
  return `${prefix}${Date.now().toString(36)}${counter}`;
}

export function notify(text: string) {
  counter += 1;
  set({ toast: { id: counter, text, undo: null } });
}

function commit(text: string, patch: Partial<VelaData>) {
  counter += 1;
  const before = get().data;
  set({
    data: { ...before, ...patch },
    toast: { id: counter, text, undo: before },
  });
}

export function undo() {
  const toast = get().toast;
  if (toast?.undo) set({ data: toast.undo, toast: null });
}

export function dismissToast(id: number) {
  if (get().toast?.id === id) set({ toast: null });
}

export function setLook(name: "team" | "portal", look: Look) {
  try {
    localStorage.setItem(`${LOOK_KEY}-${name}`, look);
  } catch {}
  set(name === "team" ? { teamLook: look } : { portalLook: look });
}

export function setViewer(viewer: Partial<Viewer>) {
  set((state) => ({ viewer: { ...state.viewer, ...viewer } }));
}

function changeLead(id: string, change: (lead: Lead) => Lead) {
  return get().data.leads.map((lead) => (lead.id === id ? change(lead) : lead));
}

function changeClient(id: string, change: (client: Client) => Client) {
  return get().data.clients.map((client) =>
    client.id === id ? change(client) : client,
  );
}

function event(kind: LeadEvent["kind"], text: string): LeadEvent {
  return { id: nextId("e"), daysAgo: 0, kind, text };
}

function bumpWeek(
  personId: string,
  field: "calls" | "conversations" | "booked" | "closed",
  more: ("calls" | "conversations")[] = [],
) {
  return get().data.closers.map((closer) =>
    closer.personId === personId
      ? {
          ...closer,
          weeks: closer.weeks.map((week, index) =>
            index === closer.weeks.length - 1
              ? [field, ...more].reduce(
                  (next, key) => ({ ...next, [key]: next[key] + 1 }),
                  week,
                )
              : week,
          ),
        }
      : closer,
  );
}

export function logCall(
  id: string,
  outcome: "Spoke" | "No answer",
  note: string,
) {
  const lead = get().data.leads.find((item) => item.id === id);
  if (!lead) return;
  const spoke = outcome === "Spoke";
  commit(`Call logged for ${lead.company}`, {
    leads: changeLead(id, (item) => ({
      ...item,
      firstReply: true,
      minutesWaiting: 0,
      lastTouch: 0,
      stage: item.stage === "New lead" && spoke ? "Contacted" : item.stage,
      nextStep: spoke ? item.nextStep : "Try again",
      nextIn: spoke ? Math.max(1, item.nextIn) : 1,
      events: [
        event(
          "call",
          note.trim() || (spoke ? "Spoke on the phone." : "No answer."),
        ),
        ...item.events,
      ],
    })),
    closers: bumpWeek(lead.ownerId, "calls", spoke ? ["conversations"] : []),
  });
}

export function setNextStep(id: string, nextStep: string, nextIn: number) {
  commit("Next step saved", {
    leads: changeLead(id, (lead) => ({ ...lead, nextStep, nextIn })),
  });
}

export function moveLead(id: string, stage: Stage, reason = "") {
  const lead = get().data.leads.find((item) => item.id === id);
  if (!lead || lead.stage === stage || stage === "Won") return;
  commit(`${lead.company} moved to ${stage.toLowerCase()}`, {
    leads: changeLead(id, (item) => ({
      ...item,
      stage,
      firstReply: true,
      minutesWaiting: 0,
      lastTouch: 0,
      events: [
        event(
          "stage",
          `Moved to ${stage.toLowerCase()}.${reason ? ` ${reason}.` : ""}`,
        ),
        ...item.events,
      ],
    })),
    ...(stage === "Audit call booked"
      ? { closers: bumpWeek(lead.ownerId, "booked") }
      : {}),
  });
}

export function markPaid(id: string) {
  const { data } = get();
  const lead = data.leads.find((item) => item.id === id);
  if (!lead || lead.stage === "Won") return null;
  if (territoryHolder(data.clients, lead.trade, lead.area)) {
    notify(`${lead.trade} in ${lead.area} is already taken`);
    return null;
  }
  const client: Client = {
    id: lead.id,
    company: lead.company,
    contact: lead.contact,
    trade: lead.trade,
    area: lead.area,
    phase: "Foundation",
    startedDaysAgo: 0,
    hoursSincePaid: 0,
    monthly: lead.monthly,
    closerId: data.closers.some((closer) => closer.personId === lead.ownerId)
      ? lead.ownerId
      : null,
    source: lead.source,
    months: [],
    weeklyCalls: [],
    baseline: null,
    grid: [],
    rating: 0,
    aiMentions: 0,
    keywords: [],
    replyHours: 1,
    usualReplyHours: 1,
    paymentDaysLate: 0,
    missedCalls: 0,
    onboarding: newSteps(),
    milestones: newMilestones(),
    wins: [],
    done: [],
    next: [
      "Connect your Google accounts",
      "Save your starting point",
      "Hold the kickoff call",
    ],
    reportPublished: true,
    reportNote: "",
    flagPlan: "",
  };
  commit(`${lead.company} is now a client. The checklist is ready.`, {
    leads: changeLead(id, (item) => ({
      ...item,
      stage: "Won",
      firstReply: true,
      lastTouch: 0,
      events: [
        event("stage", "Paid. Handed over to the team."),
        ...item.events,
      ],
    })),
    clients: [...data.clients, client],
    closers: bumpWeek(lead.ownerId, "closed"),
    tasks: [
      {
        id: nextId("t"),
        title: "Capture the starting point",
        clientId: client.id,
        ownerId: "theo",
        dueIn: 1,
        hours: 1,
        seconds: 0,
        status: "To do",
        blockedBy: "",
      },
      ...data.tasks,
    ],
  });
  return client.id;
}

function buildLead(input: LeadInput): Lead {
  return {
    ...input,
    id: nextId("l"),
    stage: "New lead",
    minutesWaiting: 0,
    firstReply: false,
    lastTouch: 0,
    nextStep: "Call back",
    nextIn: 0,
    events: [event("note", `Came in from ${channelWords(input.channel)}.`)],
  };
}

export function addLead(input: LeadInput) {
  const lead = buildLead(input);
  commit(`${lead.company} added`, { leads: [lead, ...get().data.leads] });
  return lead.id;
}

export function importLeads(inputs: LeadInput[]) {
  commit(`${inputs.length} leads added`, {
    leads: [...inputs.map(buildLead), ...get().data.leads],
  });
}

export function toggleStep(clientId: string, stepId: string) {
  commit("Checklist updated", {
    clients: changeClient(clientId, (client) => ({
      ...client,
      onboarding: client.onboarding.map((step) =>
        step.id === stepId ? { ...step, done: !step.done } : step,
      ),
    })),
  });
}

export function captureBaseline(
  clientId: string,
  input: Omit<Baseline, "capturedDaysAgo">,
) {
  const { data } = get();
  commit("Starting point saved", {
    clients: changeClient(clientId, (client) => ({
      ...client,
      baseline: { ...input, capturedDaysAgo: 0 },
      grid: input.grid,
      rating: input.rating,
      aiMentions: input.aiMentions,
      onboarding: client.onboarding.map((step) =>
        step.id === "baseline" ? { ...step, done: true } : step,
      ),
      done: ["Saved your starting point", ...client.done],
      next: client.next.filter((item) => !/starting point/i.test(item)),
    })),
    tasks: data.tasks.map((task) =>
      task.clientId === clientId && task.title === "Capture the starting point"
        ? { ...task, status: "Done" }
        : task,
    ),
  });
}

export function savePlan(clientId: string, flagPlan: string) {
  commit("Plan saved. The client can see it.", {
    clients: changeClient(clientId, (client) => ({ ...client, flagPlan })),
  });
}

export function saveReportNote(clientId: string, reportNote: string) {
  commit("Note saved", {
    clients: changeClient(clientId, (client) => ({ ...client, reportNote })),
  });
}

export function publishReport(clientId: string) {
  const client = get().data.clients.find((item) => item.id === clientId);
  if (!client || reportLocked(client)) return;
  commit(`${client.company} can now see the report`, {
    clients: changeClient(clientId, (item) => ({
      ...item,
      reportPublished: true,
    })),
  });
}

export function paymentReceived(clientId: string) {
  commit("Payment marked as received", {
    clients: changeClient(clientId, (client) => ({
      ...client,
      paymentDaysLate: 0,
    })),
  });
}

export function addTask(
  input: Pick<Task, "title" | "clientId" | "ownerId" | "dueIn" | "hours">,
) {
  commit("Task added", {
    tasks: [
      { ...input, id: nextId("t"), seconds: 0, status: "To do", blockedBy: "" },
      ...get().data.tasks,
    ],
  });
}

export function toggleTask(id: string) {
  const { data, timer } = get();
  const task = data.tasks.find((item) => item.id === id);
  if (!task) return;
  const done = task.status !== "Done";
  if (timer?.taskId === id) stopTimer();
  commit(done ? `Done: ${task.title}` : `Reopened: ${task.title}`, {
    tasks: get().data.tasks.map((item) =>
      item.id === id
        ? { ...item, status: done ? "Done" : "To do", blockedBy: "" }
        : item,
    ),
  });
}

export function setBlocked(id: string, blockedBy: string) {
  commit(blockedBy ? "Marked as stuck" : "No longer stuck", {
    tasks: get().data.tasks.map((task) =>
      task.id === id
        ? { ...task, blockedBy, status: blockedBy ? "Blocked" : "Doing" }
        : task,
    ),
  });
}

export function stopTimer() {
  const { timer, data } = get();
  if (!timer) return;
  const seconds = Math.round((Date.now() - timer.startedAt) / 1000);
  set({
    timer: null,
    data: {
      ...data,
      tasks: data.tasks.map((task) =>
        task.id === timer.taskId
          ? { ...task, seconds: task.seconds + seconds }
          : task,
      ),
    },
  });
}

export function startTimer(taskId: string) {
  stopTimer();
  const { data } = get();
  set({
    timer: { taskId, startedAt: Date.now() },
    data: {
      ...data,
      tasks: data.tasks.map((task) =>
        task.id === taskId && task.status === "To do"
          ? { ...task, status: "Doing" }
          : task,
      ),
    },
  });
}

export function decideGate(
  id: string,
  status: "Approved" | "Sent back",
  note: string,
) {
  const gate = get().data.gates.find((item) => item.id === id);
  if (!gate) return;
  commit(
    status === "Approved" ? `${gate.name} approved` : `${gate.name} sent back`,
    {
      gates: get().data.gates.map((item) =>
        item.id === id ? { ...item, status, note } : item,
      ),
      ...(status === "Sent back"
        ? {
            tasks: [
              {
                id: nextId("t"),
                title: `Fix and resend: ${gate.name.toLowerCase()}`,
                clientId: gate.clientId,
                ownerId: gate.byId,
                dueIn: 1,
                hours: 1,
                seconds: 0,
                status: "To do" as const,
                blockedBy: "",
              },
              ...get().data.tasks,
            ],
          }
        : {}),
    },
  );
}

export function runAutomation(id: string) {
  const item = get().data.automations.find((entry) => entry.id === id);
  if (!item) return;
  commit(`${item.name} ran with sample data`, {
    automations: get().data.automations.map((entry) =>
      entry.id === id
        ? {
            ...entry,
            state: "Running",
            error: "",
            minutesAgo: 0,
            runs: entry.runs + 1,
          }
        : entry,
    ),
  });
}

export function pauseAutomation(id: string) {
  const item = get().data.automations.find((entry) => entry.id === id);
  if (!item) return;
  const paused = item.state === "Paused";
  commit(paused ? `${item.name} is on` : `${item.name} is paused`, {
    automations: get().data.automations.map((entry) =>
      entry.id === id
        ? { ...entry, state: paused ? "Running" : "Paused" }
        : entry,
    ),
  });
}

export function saveSettings(settings: Settings) {
  commit("Settings saved", { settings });
}

export function askQuestion(clientId: string, question: string) {
  const { data } = get();
  const short = question.length > 60 ? `${question.slice(0, 57)}...` : question;
  commit("Sent. Your team will reply within one working day.", {
    tasks: [
      {
        id: nextId("t"),
        title: `Reply to client: ${short}`,
        clientId,
        ownerId: "adam",
        dueIn: 0,
        hours: 0.5,
        seconds: 0,
        status: "To do",
        blockedBy: "",
      },
      ...data.tasks,
    ],
  });
}

export function resetData() {
  set({ data: seedData(), timer: null, preview: "ready" });
  notify("Sample data is back to the start");
}
