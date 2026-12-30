import {
  AREAS,
  OPEN_STAGES,
  type Client,
  type Closer,
  type Lead,
  type Person,
  type Role,
  type Settings,
  type Stage,
  type Task,
  type VelaData,
} from "@/data/vela";
import { scoreStatus, trendDirection, type Status } from "@/lib/status";
import {
  canOpen,
  canSeeClientMoney,
  visibleLeads,
  visibleTasks,
} from "./access";
import { minutesLabel, money, plural } from "./format";

export const REPLY_TARGET_MINUTES = 60;
export const TEXT_TARGET_MINUTES = 5;
export const BASELINE_HOURS = 24;
export const QUIET_DAYS = 5;

export const STAGE_CHANCE: Record<Stage, number> = {
  "New lead": 10,
  Contacted: 20,
  "Audit call booked": 35,
  "Audit call done": 50,
  "Proposal sent": 60,
  Negotiation: 80,
  Won: 100,
  Lost: 0,
};

export function isOpen(lead: Lead) {
  return (OPEN_STAGES as readonly Stage[]).includes(lead.stage);
}

export function leadUrgency(lead: Lead): { status: Status; reason: string } {
  if (!isOpen(lead)) return { status: "neutral", reason: lead.stage };
  if (!lead.firstReply) {
    const late = lead.minutesWaiting > REPLY_TARGET_MINUTES;
    const slow = lead.minutesWaiting > TEXT_TARGET_MINUTES;
    return {
      status: late ? "critical" : slow ? "warning" : "good",
      reason: lead.minutesWaiting
        ? `Waiting ${minutesLabel(lead.minutesWaiting)} for a first call`
        : "Just came in",
    };
  }
  if (lead.nextIn < 0) {
    return {
      status: lead.nextIn < -3 ? "critical" : "warning",
      reason: `Next step is ${plural(-lead.nextIn, "day")} late`,
    };
  }
  if (lead.lastTouch >= QUIET_DAYS) {
    return {
      status: "warning",
      reason: `Quiet for ${plural(lead.lastTouch, "day")}`,
    };
  }
  return { status: "good", reason: "On track" };
}

export function pipelineValue(leads: Lead[]) {
  return leads.filter(isOpen).reduce((sum, lead) => sum + lead.monthly, 0);
}

export function likelyValue(leads: Lead[]) {
  return leads
    .filter(isOpen)
    .reduce(
      (sum, lead) => sum + (lead.monthly * STAGE_CHANCE[lead.stage]) / 100,
      0,
    );
}

export function monthlyIncome(clients: Client[]) {
  return clients.reduce((sum, client) => sum + client.monthly, 0);
}

export function baselineMissing(client: Client) {
  return !client.baseline && client.hoursSincePaid > BASELINE_HOURS;
}

export function isOnboarding(client: Client) {
  return client.onboarding.some((step) => !step.done);
}

export function callTrend(client: Client) {
  return trendDirection(client.weeklyCalls);
}

export function clientHealth(client: Client) {
  const reasons: { text: string; points: number }[] = [];
  const trend = callTrend(client);
  if (baselineMissing(client)) {
    reasons.push({ text: "No starting point captured yet", points: -35 });
  }
  if (trend === "dropping") {
    reasons.push({ text: "Calls are falling", points: -30 });
  }
  if (trend === "flat") {
    reasons.push({ text: "Calls have not moved in 8 weeks", points: -12 });
  }
  if (client.replyHours >= client.usualReplyHours * 1.5) {
    reasons.push({
      text: `Takes ${client.replyHours} hours to reply, usually ${client.usualReplyHours}`,
      points: -15,
    });
  }
  if (client.paymentDaysLate > 7) {
    reasons.push({
      text: `Payment is ${plural(client.paymentDaysLate, "day")} late`,
      points: -15,
    });
  }
  if (client.missedCalls > 0) {
    reasons.push({
      text: `Missed ${plural(client.missedCalls, "check-in call")}`,
      points: -8 * client.missedCalls,
    });
  }
  const score = Math.max(
    0,
    100 + reasons.reduce((sum, reason) => sum + reason.points, 0),
  );
  return { score, status: scoreStatus(score), reasons };
}

export function needsFlag(client: Client) {
  const trend = callTrend(client);
  return trend === "flat" || trend === "dropping";
}

export function monthDown(client: Client) {
  if (client.months.length < 2) return false;
  const now = client.months[client.months.length - 1];
  const before = client.months[client.months.length - 2];
  return now.calls < before.calls || now.leads < before.leads;
}

export const NOTE_MIN_LENGTH = 40;

export function reportLocked(client: Client) {
  return monthDown(client) && client.reportNote.trim().length < NOTE_MIN_LENGTH;
}

export function publishedMonths(client: Client) {
  return client.reportPublished ? client.months : client.months.slice(0, -1);
}

export function topThree(grid: number[]) {
  return grid.filter((rank) => rank <= 3).length;
}

export function territoryHolder(
  clients: Client[],
  trade: string,
  area: string,
) {
  return clients.find(
    (client) => client.trade === trade && client.area === area,
  );
}

export function openAreas(clients: Client[], trade: string) {
  return AREAS.filter((area) => !territoryHolder(clients, trade, area));
}

export function weekTasks(tasks: Task[], personId?: string) {
  const mine = personId
    ? tasks.filter((task) => task.ownerId === personId)
    : tasks;
  const due = mine.filter((task) => task.dueIn <= 0 || task.status === "Done");
  const done = due.filter((task) => task.status === "Done");
  return {
    due: due.length,
    done: done.length,
    percent: due.length ? Math.round((done.length / due.length) * 100) : 100,
  };
}

const HOURS_PER_CLIENT: Record<string, number> = {
  priya: 3,
  ben: 1.5,
  lena: 1.5,
  sam: 1.5,
};

export function personLoad(person: Person, data: VelaData) {
  const regular = (HOURS_PER_CLIENT[person.id] ?? 0) * data.clients.length;
  const project = data.tasks
    .filter(
      (task) =>
        task.ownerId === person.id && task.status !== "Done" && task.dueIn <= 7,
    )
    .reduce(
      (sum, task) => sum + Math.max(0, task.hours - task.seconds / 3600),
      0,
    );
  const hours = Math.round((regular + project) * 10) / 10;
  return {
    hours,
    percent: Math.round((hours / person.hoursPerWeek) * 100),
    free: person.hoursPerWeek - hours,
  };
}

export function roomForClients(data: VelaData) {
  const rooms = data.people
    .filter((person) => person.role === "delivery")
    .map((person) => ({
      person,
      room: Math.max(
        0,
        Math.floor(
          personLoad(person, data).free / (HOURS_PER_CLIENT[person.id] ?? 1),
        ),
      ),
    }))
    .sort((a, b) => a.room - b.room);
  return { room: rooms[0].room, limit: rooms[0].person };
}

export function loadStatus(percent: number): Status {
  if (percent > 100) return "critical";
  if (percent > 85) return "warning";
  return "good";
}

export function opsScore(data: VelaData) {
  const waiting = data.gates.filter((gate) => gate.status === "Waiting");
  const quick = waiting.filter((gate) => gate.waitingHours <= 24);
  const healthy = data.automations.filter((item) => item.state !== "Failed");
  const parts = [
    {
      key: "onTime" as const,
      label: "Tasks done on time",
      value: weekTasks(data.tasks).percent,
    },
    {
      key: "clientHealth" as const,
      label: "Average client health",
      value: Math.round(
        data.clients.reduce(
          (sum, client) => sum + clientHealth(client).score,
          0,
        ) / data.clients.length,
      ),
    },
    {
      key: "gates" as const,
      label: "Approvals answered within a day",
      value: waiting.length
        ? Math.round((quick.length / waiting.length) * 100)
        : 100,
    },
    {
      key: "automations" as const,
      label: "Automations working",
      value: Math.round((healthy.length / data.automations.length) * 100),
    },
  ];
  const weights = data.settings.weights;
  const total = parts.reduce((sum, part) => sum + weights[part.key], 0);
  const score = total
    ? Math.round(
        parts.reduce((sum, part) => sum + part.value * weights[part.key], 0) /
          total,
      )
    : 0;
  return { score, status: scoreStatus(score), parts };
}

export function commissionRate(
  source: "Inbound" | "Outbound",
  settings: Settings,
) {
  return source === "Inbound" ? settings.inboundRate : settings.outboundRate;
}

export function commission(
  closerId: string,
  clients: Client[],
  settings: Settings,
) {
  const windowDays = settings.basis === "First month only" ? 30 : 365;
  const lines = clients
    .filter(
      (client) =>
        client.closerId === closerId && client.startedDaysAgo <= windowDays,
    )
    .map((client) => {
      const rate = commissionRate(client.source, settings);
      return {
        client,
        rate,
        amount: (client.monthly * rate) / 100,
      };
    });
  const earned = lines.reduce((sum, line) => sum + line.amount, 0);
  return { lines, earned, paid: Math.max(earned, settings.draw) };
}

export const RAMP = { bookedBy30: 10, closedBy60: 1 };

export function closerRamp(closer: Closer) {
  const booked = closer.weeks.reduce((sum, week) => sum + week.booked, 0);
  const closed = closer.weeks.reduce((sum, week) => sum + week.closed, 0);
  const expected = Math.min(1, closer.daysIn / 30) * RAMP.bookedBy30;
  const clientDue = closer.daysIn >= 60;
  const onTrack =
    booked >= expected && (!clientDue || closed >= RAMP.closedBy60);
  return { booked, closed, expected: Math.round(expected), onTrack };
}

export type Move = {
  id: string;
  weight: number;
  status: Status;
  title: string;
  why: string;
  cta: string;
  to: string;
};

function salesMoves(data: VelaData, role: Role, personId: string): Move[] {
  return visibleLeads(data.leads, role, personId)
    .filter(isOpen)
    .flatMap((lead): Move[] => {
      const urgency = leadUrgency(lead);
      if (!lead.firstReply) {
        return [
          {
            id: `reply-${lead.id}`,
            weight: 80 + Math.min(18, lead.minutesWaiting / 5),
            status: urgency.status === "good" ? "warning" : urgency.status,
            title: `Call ${lead.contact} at ${lead.company}`,
            why: `${urgency.reason}. The target is a call within the hour.`,
            cta: "Open lead",
            to: `lead-${lead.id}`,
          },
        ];
      }
      if (urgency.status === "good" && lead.nextIn > 0) return [];
      if (urgency.status === "good" && role !== "closer") return [];
      return [
        {
          id: `lead-${lead.id}`,
          weight:
            (STAGE_CHANCE[lead.stage] / 100) * 40 +
            (lead.nextIn < 0 ? 38 : 20) +
            lead.monthly / 1000,
          status: urgency.status === "good" ? "neutral" : urgency.status,
          title: `${lead.nextStep}: ${lead.company}`,
          why:
            urgency.status === "good"
              ? `${lead.stage}. Due today.`
              : `${urgency.reason}. ${lead.stage}, about ${STAGE_CHANCE[lead.stage]}% likely to close.`,
          cta: "Open lead",
          to: `lead-${lead.id}`,
        },
      ];
    });
}

function clientMoves(data: VelaData, role: Role): Move[] {
  return data.clients.flatMap((client): Move[] => {
    const moves: Move[] = [];
    const health = clientHealth(client);
    if (baselineMissing(client)) {
      moves.push({
        id: `baseline-${client.id}`,
        weight: 99,
        status: "critical",
        title: `Capture the starting point for ${client.company}`,
        why: `Paid ${client.hoursSincePaid} hours ago. Without it we cannot prove what changed.`,
        cta: "Capture it",
        to: `client-${client.id}-start`,
      });
    }
    if (needsFlag(client) && !client.flagPlan) {
      const dropping = callTrend(client) === "dropping";
      moves.push({
        id: `flag-${client.id}`,
        weight: dropping ? 92 : 58,
        status: dropping ? "critical" : "warning",
        title: dropping
          ? `${client.company} is losing calls`
          : `${client.company} has stopped growing`,
        why: health.reasons
          .slice(0, 2)
          .map((reason) => reason.text)
          .join(". ")
          .concat("."),
        cta: "Write the plan",
        to: `client-${client.id}`,
      });
    }
    if (role === "founder" && client.paymentDaysLate > 7) {
      moves.push({
        id: `pay-${client.id}`,
        weight: 70,
        status: "warning",
        title: `Ask ${client.company} about their payment`,
        why: `It is ${plural(client.paymentDaysLate, "day")} late. Late payment often comes before a client leaves.`,
        cta: "Open client",
        to: `client-${client.id}`,
      });
    }
    const milestone = client.milestones.find(
      (item) => item.unlockedDaysAgo !== null && item.unlockedDaysAgo <= 12,
    );
    if (role === "founder" && milestone && health.status === "good") {
      moves.push({
        id: `win-${client.id}`,
        weight: 45,
        status: "good",
        title: `Ask ${client.company} for a review`,
        why: `They just reached a milestone: ${milestone.label.toLowerCase()}. This is the best week to ask.`,
        cta: "Get the message",
        to: `client-${client.id}`,
      });
    }
    return moves;
  });
}

function workMoves(data: VelaData, role: Role, personId: string): Move[] {
  const moves: Move[] = [];
  if (role === "ops" || role === "founder") {
    data.gates
      .filter((gate) => gate.status === "Waiting")
      .forEach((gate) => {
        const client = data.clients.find((item) => item.id === gate.clientId);
        const missing = gate.checks.filter((check) => !check.ok).length;
        moves.push({
          id: `gate-${gate.id}`,
          weight: (role === "ops" ? 62 : 30) + Math.min(20, gate.waitingHours),
          status: gate.waitingHours > 24 ? "warning" : "neutral",
          title: `${gate.name} for ${client?.company ?? "a client"}`,
          why: missing
            ? `Waiting ${gate.waitingHours} hours. ${plural(missing, "check")} still open.`
            : `Waiting ${gate.waitingHours} hours. Every check passed.`,
          cta: "Review it",
          to: "approvals",
        });
      });
  }
  if (role === "automation" || role === "founder") {
    data.automations
      .filter((item) => item.state === "Failed")
      .forEach((item) =>
        moves.push({
          id: `auto-${item.id}`,
          weight: role === "automation" ? 95 : 60,
          status: "critical",
          title: `Fix ${item.name.toLowerCase()}`,
          why: `${item.error}. Numbers stop updating until it runs again.`,
          cta: "Open automation",
          to: "automations",
        }),
      );
  }
  if (role !== "closer" && role !== "founder") {
    visibleTasks(data.tasks, role, personId)
      .filter(
        (task) =>
          task.status !== "Done" &&
          (task.dueIn < 0 || (role === "delivery" && task.dueIn <= 1)),
      )
      .forEach((task) => {
        const owner = data.people.find((person) => person.id === task.ownerId);
        moves.push({
          id: `task-${task.id}`,
          weight: task.status === "Blocked" ? 78 : 60 - task.dueIn * 4,
          status:
            task.dueIn < 0
              ? task.status === "Blocked"
                ? "critical"
                : "warning"
              : "neutral",
          title: task.title,
          why: [
            task.dueIn < 0
              ? `${plural(-task.dueIn, "day")} late`
              : task.dueIn === 0
                ? "Due today"
                : "Due tomorrow",
            task.blockedBy.toLowerCase(),
            role === "delivery" ? "" : `with ${owner?.name ?? "no one"}`,
          ]
            .filter(Boolean)
            .join(", ")
            .concat("."),
          cta: "Open work",
          to: "work",
        });
      });
  }
  return moves;
}

export function nextMoves(data: VelaData, role: Role, personId: string) {
  const moves = [
    ...(canOpen(role, "pipeline") && role !== "ops"
      ? salesMoves(data, role, personId)
      : []),
    ...(role === "founder" || role === "ops" || role === "automation"
      ? clientMoves(data, role)
      : []),
    ...workMoves(data, role, personId),
  ];
  return moves.sort(
    (a, b) =>
      Number(b.status === "critical") - Number(a.status === "critical") ||
      b.weight - a.weight,
  );
}

export function daySummary(data: VelaData, role: Role, personId: string) {
  const moves = nextMoves(data, role, personId);
  const urgent = moves.filter((move) => move.status === "critical").length;
  const first = urgent
    ? `${plural(urgent, "thing")} ${urgent === 1 ? "needs" : "need"} you now.`
    : "Nothing is on fire.";
  if (role === "founder") {
    const income = monthlyIncome(data.clients);
    const risky = data.clients.filter(
      (client) => clientHealth(client).status !== "good",
    ).length;
    return `${first} ${plural(risky, "client")} could use attention, and you are ${money(Math.max(0, data.settings.goal - income))} a month from your goal.`;
  }
  if (role === "ops") {
    const waiting = data.gates.filter(
      (gate) => gate.status === "Waiting",
    ).length;
    return `${first} ${plural(waiting, "piece")} of work ${waiting === 1 ? "is" : "are"} waiting for your yes.`;
  }
  if (role === "automation") {
    const late = data.tasks.filter(
      (task) => task.dueIn < 0 && task.status !== "Done",
    ).length;
    return `${first} ${plural(late, "task")} ${late === 1 ? "is" : "are"} late across the team.`;
  }
  if (role === "closer") {
    const leads = visibleLeads(data.leads, role, personId).filter(isOpen);
    return `${first} You have ${plural(leads.length, "open lead")} worth ${money(pipelineValue(leads))} a month.`;
  }
  const mine = visibleTasks(data.tasks, role, personId).filter(
    (task) => task.status !== "Done" && task.dueIn <= 0,
  ).length;
  return `${first} ${plural(mine, "task")} to finish today.`;
}

export { canSeeClientMoney };
