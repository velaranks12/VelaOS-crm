import type { Client, Lead } from "@/data/vela";
import { callTrend } from "./rules";

function first(name: string) {
  return name.split(" ")[0];
}

export function leadDraft(lead: Lead, sender: string) {
  const open = `Hi ${first(lead.contact)}, it's ${first(sender)} from Vela Ranks.`;
  const lines: Record<string, string> = {
    "New lead": `You asked about getting more ${lead.trade.toLowerCase()} calls in ${lead.area}. I had a quick look at how you show up on Google Maps and have two things worth telling you. Do you have ten minutes today?`,
    Contacted: `I know you are busy on jobs, so I will keep this short. I can show you who gets the calls in ${lead.area} right now and why. Is tomorrow morning any good?`,
    "Audit call booked": `Looking forward to our call. I will have your Google Maps results for ${lead.area} open so you can see exactly where you stand. Anything you want me to look at first?`,
    "Audit call done": `Thanks for your time. I am putting the plan together now, with the price in it. You told me: "${lead.need}" That is what I am building it around.`,
    "Proposal sent": `Did you get a chance to read the plan? If something in it does not sit right, tell me and we will talk it through. No pressure either way.`,
    Negotiation: `Everything is ready on our side. Once the agreement is signed we connect your accounts and take a snapshot of where you are today, so you can see what changes. Shall I send it over now?`,
  };
  return `${open}\n\n${lines[lead.stage] ?? "Checking in to see how things are going. Is now a better time to talk?"}\n\n${first(sender)}`;
}

export function clientDraft(client: Client, sender: string) {
  const trend = callTrend(client);
  const hello = `Hi ${first(client.contact)},`;
  const milestone = client.milestones.find(
    (item) => item.unlockedDaysAgo !== null && item.unlockedDaysAgo <= 12,
  );
  if (trend === "dropping") {
    return `${hello}\n\nYour calls are down over the last few weeks and I wanted you to hear it from me first. ${client.flagPlan || "We are working on the cause and I will send you the plan by the end of the week."}\n\nCan we talk for ten minutes tomorrow?\n\n${first(sender)}`;
  }
  if (milestone) {
    return `${hello}\n\nYou just reached a big one: ${milestone.label.toLowerCase()}. You earned it.\n\nWould you write us a short Google review about how it has gone? And if you know another owner who could use the same, I would love an introduction.\n\n${first(sender)}`;
  }
  return `${hello}\n\nA quick update. This week we finished: ${(client.done[0] ?? "your setup").toLowerCase()}. Next up: ${(client.next[0] ?? "your plan").toLowerCase()}.\n\nAnything you want us to look at?\n\n${first(sender)}`;
}

export const OBJECTIONS = [
  {
    asks: "Are leads guaranteed?",
    say: "No one can promise how many people will call. We can promise the work, show you the numbers every month, and put our terms in writing. Read the guarantee in the agreement with them, word for word.",
  },
  {
    asks: "When will leads start?",
    say: "The website and tracking come first, so the early weeks are setup. Google takes months, not days. Ads can bring calls sooner, once the site is ready for them.",
  },
  {
    asks: "Why do I need you?",
    say: "Ask who shows up first when they search their own trade and town. Then ask what one of those jobs is worth to them.",
  },
  {
    asks: "I've been burned before.",
    say: "Ask what happened and let them finish. Then show the starting point we record on day one, so they can check our work against it.",
  },
  {
    asks: "What makes you different?",
    say: "One company per trade in each area. You own your website and accounts. You talk to the person who runs the place.",
  },
];
