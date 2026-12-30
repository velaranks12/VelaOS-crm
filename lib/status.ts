export const STATUSES = ["good", "warning", "critical", "neutral"] as const;

export type Status = (typeof STATUSES)[number];

export type TrendDirection = "rising" | "flat" | "dropping";

export const STATUS_LABELS: Record<Status, string> = {
  good: "Good",
  warning: "Needs attention",
  critical: "At risk",
  neutral: "Not rated",
};

export const STATUS_FILL: Record<Status, string> = {
  good: "bg-status-good",
  warning: "bg-status-warning",
  critical: "bg-status-critical",
  neutral: "bg-status-neutral",
};

export const STATUS_FILL_MUTED: Record<Status, string> = {
  good: "bg-status-good-muted",
  warning: "bg-status-warning-muted",
  critical: "bg-status-critical-muted",
  neutral: "bg-status-neutral-muted",
};

export const STATUS_TEXT: Record<Status, string> = {
  good: "text-status-good",
  warning: "text-status-warning",
  critical: "text-status-critical",
  neutral: "text-status-neutral",
};

export const TREND_LABELS: Record<TrendDirection, string> = {
  rising: "Rising",
  flat: "Flat",
  dropping: "Dropping",
};

export const SCORE_THRESHOLDS = { good: 70, warning: 40 };

export const TREND_TOLERANCE = 0.05;

const TREND_STATUS: Record<TrendDirection, Status> = {
  rising: "good",
  flat: "warning",
  dropping: "critical",
};

export function scoreStatus(percent: number): Status {
  if (percent >= SCORE_THRESHOLDS.good) return "good";
  if (percent >= SCORE_THRESHOLDS.warning) return "warning";
  return "critical";
}

function average(values: number[]) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function trendSplit(values: number[]) {
  return Math.floor(values.length / 2);
}

export function trendDirection(values: number[]): TrendDirection | null {
  if (values.length < 2) return null;
  const split = trendSplit(values);
  const earlier = average(values.slice(0, split));
  const recent = average(values.slice(split));
  const change = recent - earlier;
  if (Math.abs(change) <= Math.abs(earlier) * TREND_TOLERANCE) return "flat";
  return change > 0 ? "rising" : "dropping";
}

export function trendStatus(values: number[]): Status {
  const direction = trendDirection(values);
  return direction ? TREND_STATUS[direction] : "neutral";
}
