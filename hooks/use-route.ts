"use client";

import { useSyncExternalStore } from "react";
import { VIEWS, type View } from "@/lib/vela/access";

export type Route = { view: View; id: string; tab: string };

export function go(to: string) {
  window.location.hash = to;
}

function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

export function parseRoute(hash: string): Route | null {
  const name = hash.replace(/^#/, "");
  const [head, id = "", tab = ""] = name.split("-");
  if (head === "lead" && id) return { view: "pipeline", id, tab: "" };
  if (head === "client" && id) return { view: "clients", id, tab };
  if (head === "report" && id) return { view: "reports", id, tab: "" };
  if (head === "territories") {
    return { view: "pipeline", id: "", tab: "territories" };
  }
  if (head === "approvals") return { view: "work", id: "", tab: "approvals" };
  if ((VIEWS as readonly string[]).includes(head)) {
    return { view: head as View, id, tab };
  }
  return null;
}

export function useRoute() {
  const hash = useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    () => "",
  );
  return parseRoute(hash);
}
