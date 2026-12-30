const LOADED_AT = Date.now();
const DAY = 86400000;

export function money(value: number) {
  return `$${Math.round(value).toLocaleString("en-US")}`;
}

export function dayLabel(offset: number) {
  if (offset === 0) return "Today";
  if (offset === 1) return "Tomorrow";
  if (offset === -1) return "Yesterday";
  return new Date(LOADED_AT + offset * DAY).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function dueLabel(offset: number) {
  if (offset < 0) return `${plural(-offset, "day")} late`;
  return dayLabel(offset);
}

export function agoLabel(days: number) {
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

export function minutesLabel(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 2880) return `${Math.round(minutes / 60)} hr`;
  return `${Math.round(minutes / 1440)} days`;
}

export function clock(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = Math.floor(seconds % 60);
  return `${hours}:${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

export function plural(count: number, word: string, many = `${word}s`) {
  return `${count.toLocaleString("en-US")} ${count === 1 ? word : many}`;
}

export function monthLabel(monthsBack: number, long = false) {
  const today = new Date(LOADED_AT);
  return new Date(
    today.getFullYear(),
    today.getMonth() - monthsBack,
    1,
  ).toLocaleDateString("en-US", { month: long ? "long" : "short" });
}

export function todayLong() {
  return new Date(LOADED_AT).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter((part) => /^[A-Za-z]/.test(part))
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export function listWords(items: string[]) {
  if (items.length < 2) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

export function channelWords(channel: string) {
  return /^(Facebook|Google)/.test(channel) ? channel : channel.toLowerCase();
}
