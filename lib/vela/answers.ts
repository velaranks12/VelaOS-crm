import { AREAS, TRADES, type Role, type VelaData } from "@/data/vela";
import { STATUS_LABELS } from "@/lib/status";
import { canOpen, visibleLeads, visibleTasks } from "./access";
import { listWords, money, plural } from "./format";
import {
  baselineMissing,
  clientHealth,
  isOpen,
  leadUrgency,
  monthlyIncome,
  nextMoves,
  openAreas,
  roomForClients,
  territoryHolder,
} from "./rules";

export type Answer = { text: string; links: { label: string; to: string }[] };

export const SAMPLE_QUESTIONS = [
  "Who is at risk?",
  "What is late?",
  "Can we take another client?",
  "Is plumbing open in Rockville?",
  "What is broken?",
];

export function answer(
  question: string,
  data: VelaData,
  role: Role,
  personId: string,
): Answer | null {
  const text = question.trim().toLowerCase();
  if (text.length < 4) return null;
  const seesClients = canOpen(role, "clients");
  const has = (pattern: RegExp) => pattern.test(text);

  if (seesClients) {
    const client = data.clients.find((item) =>
      text.includes(item.company.toLowerCase().split(" ")[0]),
    );
    if (client) {
      const health = clientHealth(client);
      return {
        text: `${client.company} scores ${health.score} out of 100, ${STATUS_LABELS[health.status].toLowerCase()}. ${health.reasons.length ? `${health.reasons.map((reason) => reason.text).join(". ")}.` : "Nothing is pulling it down."}`,
        links: [{ label: `Open ${client.company}`, to: `client-${client.id}` }],
      };
    }
  }

  const leads = visibleLeads(data.leads, role, personId);
  const lead = leads.find((item) =>
    text.includes(item.company.toLowerCase().split(" ")[0]),
  );
  if (lead) {
    return {
      text: `${lead.company} is at ${lead.stage.toLowerCase()}. ${leadUrgency(lead).reason}. Next step: ${lead.nextStep.toLowerCase()}.`,
      links: [{ label: `Open ${lead.company}`, to: `lead-${lead.id}` }],
    };
  }

  const trade = TRADES.find((item) =>
    text.includes(item.toLowerCase().split(" ")[0].slice(0, 5)),
  );
  const area = AREAS.find((item) => text.includes(item.toLowerCase()));
  if (canOpen(role, "pipeline") && trade && area) {
    const holder = territoryHolder(data.clients, trade, area);
    const free = openAreas(data.clients, trade);
    return holder
      ? {
          text: `No. ${holder.company} already has ${trade.toLowerCase()} in ${area}. Still open: ${listWords(free.slice(0, 4))}.`,
          links: [{ label: "See territories", to: "territories" }],
        }
      : {
          text: `Yes. ${trade} in ${area} is open.`,
          links: [{ label: "See territories", to: "territories" }],
        };
  }
  if (seesClients && has(/risk|unhappy|cancel|leaving|churn|attention/)) {
    const risky = data.clients
      .map((client) => ({ client, health: clientHealth(client) }))
      .filter((item) => item.health.status !== "good")
      .sort((a, b) => a.health.score - b.health.score);
    return risky.length
      ? {
          text: `${plural(risky.length, "client")}: ${listWords(risky.map((item) => `${item.client.company} (${item.health.score})`))}.`,
          links: risky.map((item) => ({
            label: `Open ${item.client.company}`,
            to: `client-${item.client.id}`,
          })),
        }
      : { text: "No one. Every client scores 70 or more.", links: [] };
  }
  if (canOpen(role, "team") && has(/capacity|room|take|another client|busy/)) {
    const { room, limit } = roomForClients(data);
    return {
      text: room
        ? `Yes, ${plural(room, "more client")}. ${limit.name} has the least time left.`
        : `Not this week. ${limit.name} is full.`,
      links: [{ label: "See the team's week", to: "team" }],
    };
  }
  if (canOpen(role, "work") && has(/late|overdue|behind|stuck|blocked/)) {
    const late = visibleTasks(data.tasks, role, personId).filter(
      (task) => task.dueIn < 0 && task.status !== "Done",
    );
    return {
      text: late.length
        ? `${plural(late.length, "task")}: ${listWords(late.map((task) => task.title.toLowerCase()))}.`
        : "Nothing is late.",
      links: [{ label: "Open work", to: "work" }],
    };
  }
  if (canOpen(role, "automations") && has(/broke|fail|automation|down/)) {
    const failed = data.automations.filter((item) => item.state === "Failed");
    return {
      text: failed.length
        ? failed.map((item) => `${item.name}: ${item.error}.`).join(" ")
        : "Everything is running.",
      links: [{ label: "Open automations", to: "automations" }],
    };
  }
  if (seesClients && has(/baseline|starting point/)) {
    const missing = data.clients.filter(baselineMissing);
    return {
      text: missing.length
        ? `${listWords(missing.map((client) => client.company))} ${missing.length === 1 ? "has" : "have"} no starting point after 24 hours.`
        : "Every client has a starting point.",
      links: missing.map((client) => ({
        label: `Open ${client.company}`,
        to: `client-${client.id}-start`,
      })),
    };
  }
  if (role === "founder" && has(/goal|pace|income|revenue|money|making/)) {
    const income = monthlyIncome(data.clients);
    return {
      text: `${money(income)} a month from ${plural(data.clients.length, "client")}. That is ${Math.round((income / data.settings.goal) * 100)}% of your ${money(data.settings.goal)} goal.`,
      links: [{ label: "See clients", to: "clients" }],
    };
  }
  if (leads.length && has(/call|follow|lead|next/)) {
    const next = leads
      .filter(isOpen)
      .sort(
        (a, b) =>
          Number(a.firstReply) - Number(b.firstReply) || a.nextIn - b.nextIn,
      )[0];
    if (next) {
      return {
        text: `${next.contact} at ${next.company}. ${leadUrgency(next).reason}.`,
        links: [{ label: `Open ${next.company}`, to: `lead-${next.id}` }],
      };
    }
  }
  if (has(/today|should i|do first|next|now/)) {
    const move = nextMoves(data, role, personId)[0];
    return move
      ? {
          text: `${move.title}. ${move.why}`,
          links: [{ label: move.cta, to: move.to }],
        }
      : { text: "You are all caught up.", links: [] };
  }
  return null;
}
