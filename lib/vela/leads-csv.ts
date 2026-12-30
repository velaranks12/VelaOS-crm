import { AREAS, TRADES, type Lead } from "@/data/vela";
import { parseCsv, toCsv } from "@/lib/csv";

export type LeadInput = Pick<
  Lead,
  | "company"
  | "contact"
  | "phone"
  | "trade"
  | "area"
  | "source"
  | "channel"
  | "monthly"
  | "need"
  | "ownerId"
>;

export const LEAD_COLUMNS = [
  "company",
  "contact",
  "phone",
  "trade",
  "area",
  "source",
  "channel",
  "monthly",
  "need",
];

export const SAMPLE_LEADS = toCsv([
  LEAD_COLUMNS,
  [
    "Cedar Point Electric",
    "Nat Holloway",
    "(703) 555-0141",
    "Electrical",
    "Bowie",
    "Inbound",
    "Google search",
    2000,
    "Wants panel upgrade calls",
  ],
  [
    "Millrace Roofing",
    "Ari Vance",
    "(703) 555-0142",
    "Roofing",
    "Arlington",
    "Outbound",
    "Cold call",
    2500,
    "No website since May",
  ],
  [
    "Foxglove Gardens",
    "Jules Penn",
    "(703) 555-0143",
    "Landscaping",
    "Leesburg",
    "",
    "Trade show",
    2000,
    "Met at a show",
  ],
]);

export function readLeads(text: string, ownerId: string) {
  const [header = [], ...rows] = parseCsv(text);
  const names = header.map((name) => name.toLowerCase());
  const missing = ["company", "contact", "source"].filter(
    (name) => !names.includes(name),
  );
  const ready: LeadInput[] = [];
  const problems: { row: number; company: string; reason: string }[] = [];
  if (missing.length) {
    return { missing, ready, problems };
  }
  rows.forEach((cells, index) => {
    const value = (name: string) => cells[names.indexOf(name)] ?? "";
    const source = ["Inbound", "Outbound"].find(
      (item) => item.toLowerCase() === value("source").toLowerCase(),
    ) as Lead["source"] | undefined;
    const trade = TRADES.find(
      (item) => item.toLowerCase() === value("trade").toLowerCase(),
    );
    const area = AREAS.find(
      (item) => item.toLowerCase() === value("area").toLowerCase(),
    );
    const reason = !value("company")
      ? "No company name"
      : !source
        ? "Say if it is inbound or outbound"
        : !trade
          ? "Trade is not on the list"
          : !area
            ? "Area is not on the list"
            : "";
    if (reason || !source || !trade || !area) {
      problems.push({
        row: index + 2,
        company: value("company") || "No name",
        reason,
      });
      return;
    }
    ready.push({
      company: value("company"),
      contact: value("contact") || "Owner",
      phone: value("phone"),
      trade,
      area,
      source,
      channel: value("channel") || "Imported",
      monthly: Number(value("monthly").replace(/[^0-9.]/g, "")) || 0,
      need: value("need"),
      ownerId,
    });
  });
  return { missing, ready, problems };
}
