import type { Role } from "@/data/vela";

export const VIEWERS: { role: Role; personId: string; label: string }[] = [
  { role: "founder", personId: "adam", label: "Founder" },
  { role: "ops", personId: "nadia", label: "Operations" },
  { role: "automation", personId: "theo", label: "Automation" },
  { role: "closer", personId: "marcus", label: "Closer" },
  { role: "closer", personId: "jess", label: "Closer, new" },
  { role: "delivery", personId: "priya", label: "Content" },
  { role: "delivery", personId: "ben", label: "Websites" },
  { role: "delivery", personId: "lena", label: "Search" },
  { role: "delivery", personId: "sam", label: "Ads" },
];
