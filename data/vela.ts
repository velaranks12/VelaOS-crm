export const STAGES = [
  "New lead",
  "Contacted",
  "Audit call booked",
  "Audit call done",
  "Proposal sent",
  "Negotiation",
  "Won",
  "Lost",
] as const;

export type Stage = (typeof STAGES)[number];

export const OPEN_STAGES = STAGES.slice(0, 6);

export type Role =
  | "founder"
  | "ops"
  | "automation"
  | "closer"
  | "delivery"
  | "client";

export type Person = {
  id: string;
  name: string;
  role: Role;
  title: string;
  hoursPerWeek: number;
};

export type LeadEvent = {
  id: string;
  daysAgo: number;
  kind: "call" | "text" | "email" | "note" | "stage";
  text: string;
};

export type Lead = {
  id: string;
  company: string;
  contact: string;
  trade: string;
  area: string;
  source: "Inbound" | "Outbound";
  channel: string;
  stage: Stage;
  monthly: number;
  ownerId: string;
  minutesWaiting: number;
  firstReply: boolean;
  lastTouch: number;
  nextStep: string;
  nextIn: number;
  phone: string;
  need: string;
  events: LeadEvent[];
};

export type Keyword = { term: string; start: number | null; now: number | null };

export type Month = {
  calls: number;
  leads: number;
  jobs: number;
  spend: number;
  views: number;
  reviews: number;
};

export type Step = {
  id: string;
  label: string;
  ownerId: string;
  done: boolean;
};

export type Milestone = {
  id: string;
  label: string;
  hint: string;
  progress: number;
  target: number;
  unlockedDaysAgo: number | null;
};

export type Baseline = {
  capturedDaysAgo: number;
  views: number;
  calls: number;
  reviews: number;
  rating: number;
  aiMentions: number;
  grid: number[];
};

export type Client = {
  id: string;
  company: string;
  contact: string;
  trade: string;
  area: string;
  phase: "Foundation" | "Google visibility" | "Momentum" | "Scale";
  startedDaysAgo: number;
  hoursSincePaid: number;
  monthly: number;
  closerId: string | null;
  source: "Inbound" | "Outbound";
  months: Month[];
  weeklyCalls: number[];
  baseline: Baseline | null;
  grid: number[];
  rating: number;
  aiMentions: number;
  keywords: Keyword[];
  replyHours: number;
  usualReplyHours: number;
  paymentDaysLate: number;
  missedCalls: number;
  onboarding: Step[];
  milestones: Milestone[];
  wins: { daysAgo: number; text: string }[];
  done: string[];
  next: string[];
  reportPublished: boolean;
  reportNote: string;
  flagPlan: string;
};

export type Task = {
  id: string;
  title: string;
  clientId: string | null;
  ownerId: string;
  dueIn: number;
  hours: number;
  seconds: number;
  status: "To do" | "Doing" | "Blocked" | "Done";
  blockedBy: string;
};

export type Gate = {
  id: string;
  name: string;
  clientId: string;
  byId: string;
  waitingHours: number;
  checks: { label: string; ok: boolean }[];
  status: "Waiting" | "Approved" | "Sent back";
  note: string;
};

export type Automation = {
  id: string;
  name: string;
  does: string;
  from: "Stripe" | "GoHighLevel" | "n8n";
  minutesAgo: number;
  runs: number;
  fails: number;
  state: "Running" | "Failed" | "Paused";
  error: string;
  payload: string;
};

export type CloserWeek = {
  calls: number;
  conversations: number;
  booked: number;
  closed: number;
  cost: number;
};

export type Closer = {
  personId: string;
  daysIn: number;
  weeks: CloserWeek[];
};

export type Settings = {
  inboundRate: number;
  outboundRate: number;
  basis: "First month only" | "First 12 months";
  draw: number;
  goal: number;
  weights: {
    onTime: number;
    clientHealth: number;
    gates: number;
    automations: number;
  };
};

export type VelaData = {
  people: Person[];
  leads: Lead[];
  clients: Client[];
  tasks: Task[];
  gates: Gate[];
  automations: Automation[];
  closers: Closer[];
  settings: Settings;
};

export const TRADES = [
  "Plumbing",
  "Junk removal",
  "Heating and air",
  "Demolition",
  "Electrical",
  "Roofing",
  "Landscaping",
];

export const AREAS = [
  "Arlington",
  "Rockville",
  "Fairfax",
  "Bethesda",
  "Frederick",
  "Annapolis",
  "Leesburg",
  "Bowie",
];

export const PEOPLE: Person[] = [
  { id: "adam", name: "Adam Reyes", role: "founder", title: "Founder", hoursPerWeek: 20 },
  { id: "nadia", name: "Nadia Cole", role: "ops", title: "Head of operations", hoursPerWeek: 30 },
  { id: "theo", name: "Theo Park", role: "automation", title: "Automation and projects", hoursPerWeek: 35 },
  { id: "marcus", name: "Marcus Dunn", role: "closer", title: "Closer", hoursPerWeek: 40 },
  { id: "jess", name: "Jess Alvarez", role: "closer", title: "Closer", hoursPerWeek: 40 },
  { id: "priya", name: "Priya Shah", role: "delivery", title: "Content and Google profiles", hoursPerWeek: 35 },
  { id: "ben", name: "Ben Okafor", role: "delivery", title: "Websites", hoursPerWeek: 40 },
  { id: "lena", name: "Lena Fischer", role: "delivery", title: "Search strategy", hoursPerWeek: 25 },
  { id: "sam", name: "Sam Whitlock", role: "delivery", title: "Ads", hoursPerWeek: 20 },
];

export const ONBOARDING_STEPS: Omit<Step, "done">[] = [
  { id: "leadsie", label: "Send the Leadsie link to connect their accounts", ownerId: "theo" },
  { id: "welcome", label: "Send the welcome message", ownerId: "adam" },
  { id: "access", label: "Collect website and Google access", ownerId: "adam" },
  { id: "baseline", label: "Capture the starting point", ownerId: "theo" },
  { id: "handoff", label: "Write what was sold and what was promised", ownerId: "marcus" },
  { id: "automations", label: "Confirm their automations are on", ownerId: "theo" },
  { id: "kickoff", label: "Hold the kickoff call", ownerId: "adam" },
];

export function newSteps(doneIds: string[] = []): Step[] {
  return ONBOARDING_STEPS.map((step) => ({
    ...step,
    done: doneIds.includes(step.id),
  }));
}

export function newMilestones(): Milestone[] {
  return [
    { id: "live", label: "New website live", hint: "Your new site is open for business", progress: 0, target: 1, unlockedDaysAgo: null },
    { id: "firstjob", label: "First booked job", hint: "The first job that came through our work", progress: 0, target: 1, unlockedDaysAgo: null },
    { id: "pageone", label: "First page of Google", hint: "One of your main searches reaches the top 10", progress: 0, target: 1, unlockedDaysAgo: null },
    { id: "calls", label: "50 calls in a month", hint: "Counted from your tracked phone line", progress: 0, target: 50, unlockedDaysAgo: null },
    { id: "reviews", label: "100 Google reviews", hint: "Every finished job is a chance to ask", progress: 0, target: 100, unlockedDaysAgo: null },
  ];
}

const ALL_STEPS = ONBOARDING_STEPS.map((step) => step.id);

function months(
  calls: number[],
  jobRate: number,
  spend: number,
  views: number,
  reviews: number,
): Month[] {
  return calls.map((count, index) => {
    const leads = Math.round(count * 1.35);
    return {
      calls: count,
      leads,
      jobs: Math.round(leads * jobRate),
      spend,
      views: Math.round(views * (0.55 + (count / calls[calls.length - 1]) * 0.45)),
      reviews: reviews - (calls.length - 1 - index) * 5,
    };
  });
}

function milestones(values: [number, number | null][]): Milestone[] {
  return newMilestones().map((milestone, index) => ({
    ...milestone,
    progress: values[index][0],
    unlockedDaysAgo: values[index][1],
  }));
}

const POOR_GRID = [
  18, 16, 14, 17, 20, 15, 11, 9, 12, 18, 13, 9, 6, 10, 16, 16, 12, 9, 13, 19, 20,
  17, 15, 18, 20,
];

function lift(grid: number[], factor: number) {
  return grid.map((rank) => Math.max(1, Math.round(rank * factor)));
}

function lead(
  input: Omit<Lead, "events" | "phone" | "firstReply" | "minutesWaiting"> &
    Partial<Pick<Lead, "events" | "firstReply" | "minutesWaiting">>,
  index: number,
): Lead {
  return {
    minutesWaiting: 0,
    firstReply: true,
    events: [
      { id: `${input.id}-e1`, daysAgo: input.lastTouch, kind: "call", text: "Spoke for a few minutes. Wants more calls from Google Maps." },
      { id: `${input.id}-e0`, daysAgo: input.lastTouch + 3, kind: "note", text: `Source: ${input.channel}.` },
    ],
    ...input,
    phone: `(703) 555-01${String(10 + index).padStart(2, "0")}`,
  };
}

export function seedData(): VelaData {
  const leads: Lead[] = [
    lead({ id: "bluestem", company: "Bluestem Electric", contact: "Dana Whit", trade: "Electrical", area: "Arlington", source: "Inbound", channel: "Facebook ad", stage: "New lead", monthly: 2000, ownerId: "marcus", minutesWaiting: 42, firstReply: false, lastTouch: 0, nextStep: "Call back", nextIn: 0, need: "Two vans, quiet since summer. Paid an agency before and saw nothing.", events: [{ id: "bluestem-e0", daysAgo: 0, kind: "note", text: "Filled in the audit form from a Facebook ad." }] }, 0),
    lead({ id: "canyon", company: "Canyon Roofing", contact: "Lou Mercer", trade: "Roofing", area: "Bethesda", source: "Inbound", channel: "Google search", stage: "New lead", monthly: 2500, ownerId: "jess", minutesWaiting: 6, firstReply: false, lastTouch: 0, nextStep: "Call back", nextIn: 0, need: "Wants storm repair calls before spring.", events: [{ id: "canyon-e0", daysAgo: 0, kind: "note", text: "Called the main line and left a message." }] }, 1),
    lead({ id: "pinnacle", company: "Pinnacle Plumbing", contact: "Ray Santos", trade: "Plumbing", area: "Frederick", source: "Inbound", channel: "Referral", stage: "Negotiation", monthly: 3000, ownerId: "marcus", lastTouch: 6, nextStep: "Send the signed copy", nextIn: -2, need: "Ready to start. Asked for a start date in writing." }, 2),
    lead({ id: "tidewater", company: "Tidewater Junk", contact: "Kim Doyle", trade: "Junk removal", area: "Annapolis", source: "Outbound", channel: "Cold call", stage: "Proposal sent", monthly: 2500, ownerId: "marcus", lastTouch: 4, nextStep: "Ask what is holding it up", nextIn: 0, need: "Relies on one ad channel for every job." }, 3),
    lead({ id: "stonebridge", company: "Stonebridge Demo", contact: "Al Pruitt", trade: "Demolition", area: "Fairfax", source: "Outbound", channel: "Cold email", stage: "Audit call done", monthly: 3000, ownerId: "jess", lastTouch: 2, nextStep: "Send the proposal", nextIn: 0, need: "Good crews, nobody finds them online." }, 4),
    lead({ id: "oakline", company: "Oakline Heating", contact: "Terri Voss", trade: "Heating and air", area: "Rockville", source: "Inbound", channel: "Facebook ad", stage: "Audit call booked", monthly: 2500, ownerId: "marcus", lastTouch: 1, nextStep: "Audit call", nextIn: 1, need: "Missed calls after hours." }, 5),
    lead({ id: "rapid", company: "Rapid Rooter Co", contact: "Jo Bassett", trade: "Plumbing", area: "Leesburg", source: "Outbound", channel: "Cold call", stage: "Audit call booked", monthly: 2000, ownerId: "jess", lastTouch: 1, nextStep: "Audit call", nextIn: 0, need: "Stuck at the same monthly number for a year." }, 6),
    lead({ id: "maple", company: "Maple & Main Yards", contact: "Chris Hale", trade: "Landscaping", area: "Fairfax", source: "Inbound", channel: "Google search", stage: "Contacted", monthly: 2000, ownerId: "marcus", lastTouch: 9, nextStep: "Try again in the morning", nextIn: -4, need: "Wants commercial contracts." }, 7),
    lead({ id: "ironwood", company: "Ironwood Haulers", contact: "Pat Lind", trade: "Junk removal", area: "Bowie", source: "Outbound", channel: "Cold call", stage: "Contacted", monthly: 2000, ownerId: "jess", lastTouch: 3, nextStep: "Send two examples", nextIn: 1, need: "Quoting jobs at nine at night." }, 8),
    lead({ id: "beacon", company: "Beacon Electric", contact: "Mo Farrell", trade: "Electrical", area: "Rockville", source: "Outbound", channel: "Cold email", stage: "Proposal sent", monthly: 2500, ownerId: "jess", lastTouch: 1, nextStep: "Walk through the numbers", nextIn: 2, need: "Asked if leads are guaranteed." }, 9),
    lead({ id: "crest", company: "Crestview Air", contact: "Val Ortiz", trade: "Heating and air", area: "Bowie", source: "Inbound", channel: "Referral", stage: "Audit call done", monthly: 3000, ownerId: "marcus", lastTouch: 1, nextStep: "Send the proposal", nextIn: 1, need: "Referred by a happy client." }, 10),
    lead({ id: "flatrock", company: "Flatrock Roofing", contact: "Gene Cobb", trade: "Roofing", area: "Frederick", source: "Outbound", channel: "Cold call", stage: "Lost", monthly: 2000, ownerId: "jess", lastTouch: 14, nextStep: "Check in next quarter", nextIn: 60, need: "Went with a cheaper option." }, 11),
  ];

  const clients: Client[] = [
    {
      id: "ridgeline", company: "Ridgeline Plumbing", contact: "Casey Moore", trade: "Plumbing", area: "Arlington", phase: "Momentum", startedDaysAgo: 214, hoursSincePaid: 5136, monthly: 3000, closerId: "marcus", source: "Inbound",
      months: months([18, 22, 27, 34, 41, 49, 61], 0.42, 1400, 4820, 96),
      weeklyCalls: [9, 10, 11, 12, 13, 14, 15, 17],
      baseline: { capturedDaysAgo: 213, views: 1240, calls: 18, reviews: 41, rating: 4.4, aiMentions: 0, grid: POOR_GRID },
      grid: lift(POOR_GRID, 0.2), rating: 4.9, aiMentions: 4,
      keywords: [
        { term: "emergency plumber near me", start: 24, now: 1 },
        { term: "water heater repair Arlington", start: 31, now: 4 },
        { term: "drain cleaning near me", start: 18, now: 2 },
        { term: "sewer line repair Arlington", start: null, now: 11 },
      ],
      replyHours: 3, usualReplyHours: 4, paymentDaysLate: 0, missedCalls: 0,
      onboarding: newSteps(ALL_STEPS),
      milestones: milestones([[1, 180], [1, 170], [1, 96], [61, 12], [96, null]]),
      wins: [
        { daysAgo: 1, text: "Top spot on Google Maps for emergency plumber" },
        { daysAgo: 4, text: "Four new five star reviews this week" },
        { daysAgo: 12, text: "First month with more than 50 calls" },
      ],
      done: ["Rebuilt your water heater page with prices and photos", "Added 24 job photos to your Google profile", "Brought in 11 new reviews with follow up texts"],
      next: ["Launch a drain cleaning page", "Count booked jobs from ads, not only calls", "Reach 100 Google reviews"],
      reportPublished: true, reportNote: "", flagPlan: "",
    },
    {
      id: "clearhaul", company: "Clearhaul Junk Removal", contact: "Robin Tate", trade: "Junk removal", area: "Rockville", phase: "Google visibility", startedDaysAgo: 64, hoursSincePaid: 1536, monthly: 2500, closerId: "jess", source: "Outbound",
      months: months([14, 15, 14, 16, 19, 27, 38], 0.46, 900, 2310, 48),
      weeklyCalls: [5, 6, 6, 7, 8, 9, 10, 11],
      baseline: { capturedDaysAgo: 64, views: 980, calls: 16, reviews: 29, rating: 4.6, aiMentions: 0, grid: lift(POOR_GRID, 0.9) },
      grid: lift(POOR_GRID, 0.45), rating: 4.8, aiMentions: 2,
      keywords: [
        { term: "junk removal Rockville", start: 27, now: 8 },
        { term: "hot tub removal near me", start: null, now: 14 },
        { term: "estate cleanout Rockville", start: 35, now: 12 },
      ],
      replyHours: 5, usualReplyHours: 6, paymentDaysLate: 0, missedCalls: 0,
      onboarding: newSteps(ALL_STEPS),
      milestones: milestones([[1, 38], [1, 33], [1, 9], [38, null], [48, null]]),
      wins: [{ daysAgo: 2, text: "Three estate cleanouts booked from Google" }, { daysAgo: 9, text: "First search on page one" }],
      done: ["Opened pages for five nearby towns", "Set up call tracking", "Posted every week on your Google profile"],
      next: ["Add before and after photos from two jobs", "Start Google ads", "Ask your last 20 customers for a review"],
      reportPublished: false, reportNote: "", flagPlan: "",
    },
    {
      id: "northgate", company: "Northgate Heating & Air", contact: "Drew Kessler", trade: "Heating and air", area: "Fairfax", phase: "Scale", startedDaysAgo: 268, hoursSincePaid: 6432, monthly: 4000, closerId: null, source: "Inbound",
      months: months([52, 58, 61, 66, 71, 72, 72], 0.38, 2600, 6900, 171),
      weeklyCalls: [18, 17, 18, 18, 17, 18, 18, 17],
      baseline: { capturedDaysAgo: 267, views: 2100, calls: 31, reviews: 88, rating: 4.5, aiMentions: 1, grid: lift(POOR_GRID, 0.7) },
      grid: lift(POOR_GRID, 0.22), rating: 4.8, aiMentions: 5,
      keywords: [
        { term: "furnace repair Fairfax", start: 14, now: 2 },
        { term: "ac installation Fairfax", start: 19, now: 3 },
        { term: "heat pump repair near me", start: 28, now: 6 },
      ],
      replyHours: 9, usualReplyHours: 8, paymentDaysLate: 0, missedCalls: 1,
      onboarding: newSteps(ALL_STEPS),
      milestones: milestones([[1, 236], [1, 228], [1, 160], [72, 121], [171, 60]]),
      wins: [{ daysAgo: 6, text: "Twelve tune ups booked in one day" }],
      done: ["Refreshed the furnace repair page for winter", "Moved ad budget to repair searches"],
      next: ["Open a page for heat pumps", "Test a same day repair offer"],
      reportPublished: false, reportNote: "", flagPlan: "",
    },
    {
      id: "brightwater", company: "Brightwater Plumbing", contact: "Sky Bennett", trade: "Plumbing", area: "Bethesda", phase: "Google visibility", startedDaysAgo: 92, hoursSincePaid: 2208, monthly: 2500, closerId: "marcus", source: "Inbound",
      months: months([20, 22, 24, 26, 33, 37, 28], 0.35, 1200, 2650, 57),
      weeklyCalls: [10, 9, 9, 8, 8, 7, 6, 6],
      baseline: { capturedDaysAgo: 91, views: 1510, calls: 24, reviews: 38, rating: 4.3, aiMentions: 0, grid: lift(POOR_GRID, 0.85) },
      grid: lift(POOR_GRID, 0.6), rating: 4.5, aiMentions: 1,
      keywords: [
        { term: "plumber Bethesda", start: 22, now: 13 },
        { term: "toilet repair near me", start: 30, now: 17 },
        { term: "water leak repair Bethesda", start: 12, now: 15 },
      ],
      replyHours: 31, usualReplyHours: 9, paymentDaysLate: 0, missedCalls: 2,
      onboarding: newSteps(ALL_STEPS),
      milestones: milestones([[1, 61], [1, 55], [0, null], [28, null], [57, null]]),
      wins: [{ daysAgo: 20, text: "Two bathroom remodels booked from the website" }],
      done: ["Fixed slow loading on phones", "Rewrote the leak repair page"],
      next: ["Win back the leak repair search", "Add 10 fresh job photos"],
      reportPublished: false, reportNote: "", flagPlan: "",
    },
    {
      id: "oldmill", company: "Old Mill Demolition", contact: "Lee Granger", trade: "Demolition", area: "Frederick", phase: "Momentum", startedDaysAgo: 156, hoursSincePaid: 3744, monthly: 3000, closerId: "jess", source: "Outbound",
      months: months([6, 8, 9, 13, 17, 22, 26], 0.31, 1100, 1980, 44),
      weeklyCalls: [4, 4, 5, 5, 6, 6, 7, 7],
      baseline: { capturedDaysAgo: 155, views: 610, calls: 8, reviews: 12, rating: 4.7, aiMentions: 0, grid: POOR_GRID },
      grid: lift(POOR_GRID, 0.3), rating: 4.9, aiMentions: 3,
      keywords: [
        { term: "demolition contractor Frederick", start: 21, now: 2 },
        { term: "pool removal near me", start: 33, now: 7 },
        { term: "interior demolition Frederick", start: null, now: 5 },
      ],
      replyHours: 4, usualReplyHours: 6, paymentDaysLate: 0, missedCalls: 0,
      onboarding: newSteps(ALL_STEPS),
      milestones: milestones([[1, 124], [1, 118], [1, 70], [26, null], [44, null]]),
      wins: [{ daysAgo: 3, text: "Largest job so far booked from Google" }],
      done: ["Published three project stories", "Earned links from two local builders"],
      next: ["Open a pool removal page", "Film one job start to finish"],
      reportPublished: true, reportNote: "", flagPlan: "",
    },
    {
      id: "harbor", company: "Harbor Electric", contact: "Jamie Stone", trade: "Electrical", area: "Annapolis", phase: "Foundation", startedDaysAgo: 18, hoursSincePaid: 432, monthly: 2000, closerId: "jess", source: "Outbound",
      months: months([11, 12, 10, 12, 11, 12, 13], 0.4, 0, 720, 33),
      weeklyCalls: [3, 3, 2, 3, 3, 3, 3, 4],
      baseline: { capturedDaysAgo: 17, views: 690, calls: 12, reviews: 31, rating: 4.6, aiMentions: 0, grid: POOR_GRID },
      grid: lift(POOR_GRID, 0.92), rating: 4.6, aiMentions: 0,
      keywords: [
        { term: "electrician Annapolis", start: 29, now: 26 },
        { term: "panel upgrade near me", start: null, now: null },
      ],
      replyHours: 6, usualReplyHours: 6, paymentDaysLate: 0, missedCalls: 0,
      onboarding: newSteps(["leadsie", "welcome", "access", "baseline", "kickoff"]),
      milestones: milestones([[0, null], [0, null], [0, null], [13, null], [33, null]]),
      wins: [{ daysAgo: 3, text: "Your website design is ready to look at" }],
      done: ["Captured your starting point", "Finished the search plan", "Designed your new homepage"],
      next: ["Approve the website design", "Turn on call tracking", "Open the new website"],
      reportPublished: true, reportNote: "", flagPlan: "",
    },
    {
      id: "summit", company: "Summit Roofing", contact: "Alex Boyd", trade: "Roofing", area: "Leesburg", phase: "Foundation", startedDaysAgo: 1, hoursSincePaid: 31, monthly: 2000, closerId: "marcus", source: "Inbound",
      months: [], weeklyCalls: [], baseline: null, grid: [], rating: 0, aiMentions: 0,
      keywords: [], replyHours: 2, usualReplyHours: 2, paymentDaysLate: 0, missedCalls: 0,
      onboarding: newSteps(["welcome"]),
      milestones: newMilestones(),
      wins: [], done: ["Sent your welcome message"], next: ["Connect your Google accounts", "Capture your starting point", "Hold the kickoff call"],
      reportPublished: true, reportNote: "", flagPlan: "",
    },
    {
      id: "greenleaf", company: "Greenleaf Landscaping", contact: "Morgan Ives", trade: "Landscaping", area: "Bowie", phase: "Google visibility", startedDaysAgo: 74, hoursSincePaid: 1776, monthly: 2000, closerId: "jess", source: "Inbound",
      months: months([9, 10, 12, 13, 14, 15, 16], 0.33, 600, 1320, 36),
      weeklyCalls: [4, 4, 4, 4, 4, 4, 4, 4],
      baseline: { capturedDaysAgo: 73, views: 540, calls: 11, reviews: 22, rating: 4.5, aiMentions: 0, grid: POOR_GRID },
      grid: lift(POOR_GRID, 0.65), rating: 4.7, aiMentions: 1,
      keywords: [
        { term: "landscaper Bowie", start: 19, now: 9 },
        { term: "snow removal Bowie", start: null, now: 10 },
      ],
      replyHours: 14, usualReplyHours: 10, paymentDaysLate: 11, missedCalls: 1,
      onboarding: newSteps(ALL_STEPS),
      milestones: milestones([[1, 44], [1, 30], [1, 5], [16, null], [36, null]]),
      wins: [{ daysAgo: 5, text: "Landscaper Bowie is on page one" }],
      done: ["Opened a snow removal page", "Added winter photos to your Google profile"],
      next: ["Offer snow contracts to past customers", "Collect 10 reviews"],
      reportPublished: false, reportNote: "", flagPlan: "",
    },
  ];

  const tasks: Task[] = [
    { id: "t1", title: "Fix the broken quote form", clientId: "brightwater", ownerId: "ben", dueIn: -2, hours: 2, seconds: 1800, status: "Blocked", blockedBy: "Waiting for the hosting login" },
    { id: "t2", title: "Rewrite the leak repair page", clientId: "brightwater", ownerId: "priya", dueIn: 0, hours: 3, seconds: 4200, status: "Doing", blockedBy: "" },
    { id: "t3", title: "Weekly Google profile posts", clientId: "clearhaul", ownerId: "priya", dueIn: 0, hours: 1.5, seconds: 0, status: "To do", blockedBy: "" },
    { id: "t4", title: "Homepage design for approval", clientId: "harbor", ownerId: "ben", dueIn: 1, hours: 6, seconds: 14400, status: "Doing", blockedBy: "" },
    { id: "t5", title: "Search plan for roofing in Leesburg", clientId: "summit", ownerId: "lena", dueIn: 3, hours: 5, seconds: 0, status: "To do", blockedBy: "" },
    { id: "t6", title: "Heat pump page", clientId: "northgate", ownerId: "priya", dueIn: 2, hours: 4, seconds: 0, status: "To do", blockedBy: "" },
    { id: "t7", title: "Ad check: cost per lead is up", clientId: "northgate", ownerId: "sam", dueIn: -1, hours: 2, seconds: 0, status: "To do", blockedBy: "" },
    { id: "t8", title: "Reach out to three local suppliers", clientId: "oldmill", ownerId: "lena", dueIn: 2, hours: 3, seconds: 3600, status: "Doing", blockedBy: "" },
    { id: "t9", title: "Capture the starting point", clientId: "summit", ownerId: "theo", dueIn: -1, hours: 1, seconds: 0, status: "To do", blockedBy: "" },
    { id: "t10", title: "Turn on missed call text back", clientId: "harbor", ownerId: "theo", dueIn: 1, hours: 2, seconds: 0, status: "To do", blockedBy: "" },
    { id: "t11", title: "Town pages for Rockville", clientId: "clearhaul", ownerId: "priya", dueIn: -3, hours: 5, seconds: 18000, status: "Done", blockedBy: "" },
    { id: "t12", title: "Speed fixes on phones", clientId: "brightwater", ownerId: "ben", dueIn: -2, hours: 3, seconds: 10800, status: "Done", blockedBy: "" },
    { id: "t13", title: "Move ad budget to repairs", clientId: "northgate", ownerId: "sam", dueIn: -2, hours: 1, seconds: 3600, status: "Done", blockedBy: "" },
    { id: "t14", title: "Competitor check for demolition", clientId: "oldmill", ownerId: "lena", dueIn: -1, hours: 2, seconds: 7200, status: "Done", blockedBy: "" },
    { id: "t15", title: "Snow removal page", clientId: "greenleaf", ownerId: "priya", dueIn: -1, hours: 3, seconds: 10800, status: "Done", blockedBy: "" },
    { id: "t16", title: "Alert when a login expires", clientId: null, ownerId: "theo", dueIn: -1, hours: 3, seconds: 9000, status: "Done", blockedBy: "" },
    { id: "t17", title: "Review the ad creative for spring", clientId: "ridgeline", ownerId: "sam", dueIn: 4, hours: 3, seconds: 0, status: "To do", blockedBy: "" },
    { id: "t18", title: "Drain cleaning page build", clientId: "ridgeline", ownerId: "ben", dueIn: 3, hours: 5, seconds: 0, status: "To do", blockedBy: "" },
  ];

  const gates: Gate[] = [
    { id: "g1", name: "Before launch check", clientId: "harbor", byId: "ben", waitingHours: 26, status: "Waiting", note: "", checks: [{ label: "Works on phones", ok: true }, { label: "Quote form reaches the inbox", ok: true }, { label: "No broken links", ok: true }, { label: "Call tracking number is live", ok: false }] },
    { id: "g2", name: "Page content", clientId: "clearhaul", byId: "priya", waitingHours: 5, status: "Waiting", note: "", checks: [{ label: "Reads like a person wrote it", ok: true }, { label: "Prices confirmed by the client", ok: true }, { label: "Photos are from real jobs", ok: true }] },
    { id: "g3", name: "90 day review", clientId: "brightwater", byId: "theo", waitingHours: 9, status: "Waiting", note: "", checks: [{ label: "Starting point compared with today", ok: true }, { label: "Plan for the falling search", ok: false }] },
    { id: "g4", name: "Ad creative", clientId: "ridgeline", byId: "sam", waitingHours: 0, status: "Approved", note: "Good to go.", checks: [{ label: "Offer matches the website", ok: true }] },
  ];

  const automations: Automation[] = [
    { id: "a1", name: "New lead reply", does: "Texts and emails a new lead within 5 minutes", from: "GoHighLevel", minutesAgo: 6, runs: 48, fails: 0, state: "Running", error: "", payload: '{\n  "type": "ContactCreate",\n  "contact": "Lou Mercer",\n  "company": "Canyon Roofing",\n  "source": "Google search"\n}' },
    { id: "a2", name: "Payment received", does: "Creates the client, the checklist and the starting point clock", from: "Stripe", minutesAgo: 1860, runs: 2, fails: 0, state: "Running", error: "", payload: '{\n  "type": "invoice.paid",\n  "customer": "Summit Roofing",\n  "amount_paid": 200000,\n  "currency": "usd"\n}' },
    { id: "a3", name: "Weekly snapshot", does: "Saves calls, views and reviews for every client", from: "n8n", minutesAgo: 2880, runs: 8, fails: 1, state: "Failed", error: "Google login expired for Greenleaf Landscaping", payload: '{\n  "event": "snapshot.failed",\n  "client": "Greenleaf Landscaping",\n  "reason": "login_expired"\n}' },
    { id: "a4", name: "Review request", does: "Asks for a review after a finished job", from: "GoHighLevel", minutesAgo: 95, runs: 64, fails: 0, state: "Running", error: "", payload: '{\n  "event": "job.finished",\n  "client": "Ridgeline Plumbing",\n  "send": "review_request"\n}' },
    { id: "a5", name: "Website and form check", does: "Sends a test form to every client website", from: "n8n", minutesAgo: 240, runs: 56, fails: 1, state: "Running", error: "", payload: '{\n  "event": "form.test",\n  "client": "Brightwater Plumbing",\n  "reached_inbox": false\n}' },
    { id: "a6", name: "Ad spend guard", does: "Warns when spend or cost per lead jumps", from: "n8n", minutesAgo: 610, runs: 14, fails: 0, state: "Running", error: "", payload: '{\n  "event": "ads.cost_per_lead",\n  "client": "Northgate Heating & Air",\n  "change": "+18%"\n}' },
  ];

  const closers: Closer[] = [
    { personId: "marcus", daysIn: 46, weeks: [
      { calls: 162, conversations: 31, booked: 4, closed: 0, cost: 420 },
      { calls: 188, conversations: 36, booked: 5, closed: 1, cost: 430 },
      { calls: 205, conversations: 41, booked: 6, closed: 1, cost: 450 },
      { calls: 214, conversations: 44, booked: 7, closed: 1, cost: 455 },
    ] },
    { personId: "jess", daysIn: 24, weeks: [
      { calls: 98, conversations: 15, booked: 1, closed: 0, cost: 380 },
      { calls: 121, conversations: 19, booked: 1, closed: 0, cost: 390 },
      { calls: 133, conversations: 24, booked: 2, closed: 1, cost: 400 },
      { calls: 140, conversations: 26, booked: 2, closed: 0, cost: 410 },
    ] },
  ];

  return {
    people: PEOPLE,
    leads,
    clients,
    tasks,
    gates,
    automations,
    closers,
    settings: {
      inboundRate: 10,
      outboundRate: 15,
      basis: "First month only",
      draw: 1500,
      goal: 40000,
      weights: { onTime: 35, clientHealth: 35, gates: 15, automations: 15 },
    },
  };
}
