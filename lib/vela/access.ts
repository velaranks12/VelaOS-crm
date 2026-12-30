import type { Lead, Role, Task } from "@/data/vela";

export const VIEWS = [
  "today",
  "pipeline",
  "scoreboard",
  "clients",
  "reports",
  "work",
  "team",
  "automations",
  "setup",
  "portal",
] as const;

export type View = (typeof VIEWS)[number];

export const VIEW_LABELS: Record<View, string> = {
  today: "Today",
  pipeline: "Pipeline",
  scoreboard: "Scoreboard",
  clients: "Clients",
  reports: "Reports",
  work: "Work",
  team: "Team",
  automations: "Automations",
  setup: "Settings",
  portal: "Client portal",
};

const ALLOWED: Record<Role, View[]> = {
  founder: [...VIEWS],
  ops: [
    "today",
    "pipeline",
    "clients",
    "reports",
    "work",
    "team",
    "automations",
    "portal",
  ],
  automation: [
    "today",
    "clients",
    "reports",
    "work",
    "team",
    "automations",
    "portal",
  ],
  closer: ["today", "pipeline", "scoreboard"],
  delivery: ["today", "clients", "work"],
  client: ["portal"],
};

export function allowedViews(role: Role) {
  return ALLOWED[role];
}

export function canOpen(role: Role, view: View) {
  return ALLOWED[role].includes(view);
}

export function homeView(role: Role): View {
  return ALLOWED[role][0];
}

export function visibleLeads(leads: Lead[], role: Role, personId: string) {
  if (role === "founder" || role === "ops") return leads;
  if (role === "closer")
    return leads.filter((lead) => lead.ownerId === personId);
  return [];
}

export function visibleTasks(tasks: Task[], role: Role, personId: string) {
  if (role === "founder" || role === "ops" || role === "automation")
    return tasks;
  if (role === "delivery")
    return tasks.filter((task) => task.ownerId === personId);
  return [];
}

export function canSeeClientMoney(role: Role) {
  return role === "founder";
}

export function canApprove(role: Role) {
  return role === "ops" || role === "founder";
}

export function canPublish(role: Role) {
  return role === "ops" || role === "founder";
}
