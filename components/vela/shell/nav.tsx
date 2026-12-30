"use client";

import type { ComponentType, SVGProps } from "react";
import Button from "@/components/_ui/button";
import { go, useRoute } from "@/hooks/use-route";
import {
  VIEW_LABELS,
  allowedViews,
  homeView,
  type View,
} from "@/lib/vela/access";
import { isOpen, needsFlag, reportLocked } from "@/lib/vela/rules";
import { useVela } from "@/stores/vela-store";
import TodayIcon from "@/public/assets/images/vela/today.svg";
import PipelineIcon from "@/public/assets/images/vela/pipeline.svg";
import ScoreboardIcon from "@/public/assets/images/vela/scoreboard.svg";
import ClientsIcon from "@/public/assets/images/vela/clients.svg";
import ReportsIcon from "@/public/assets/images/vela/reports.svg";
import WorkIcon from "@/public/assets/images/vela/work.svg";
import TeamIcon from "@/public/assets/images/vela/team.svg";
import AutomationsIcon from "@/public/assets/images/vela/automations.svg";
import SetupIcon from "@/public/assets/images/vela/setup.svg";
import PortalIcon from "@/public/assets/images/vela/portal.svg";
import Logo from "../shared/logo";
import ViewerSwitch from "./viewer-switch";

export const VIEW_ICONS: Record<
  View,
  ComponentType<SVGProps<SVGSVGElement>>
> = {
  today: TodayIcon,
  pipeline: PipelineIcon,
  scoreboard: ScoreboardIcon,
  clients: ClientsIcon,
  reports: ReportsIcon,
  work: WorkIcon,
  team: TeamIcon,
  automations: AutomationsIcon,
  setup: SetupIcon,
  portal: PortalIcon,
};

const SECTIONS: { label: string; views: View[] }[] = [
  { label: "", views: ["today"] },
  { label: "Sales", views: ["pipeline", "scoreboard"] },
  { label: "Clients", views: ["clients", "reports", "portal"] },
  { label: "Delivery", views: ["work", "team"] },
  { label: "System", views: ["automations", "setup"] },
];

function useCounts(): Partial<Record<View, { count: number; label: string }>> {
  const data = useVela((state) => state.data);
  return {
    pipeline: {
      count: data.leads.filter((lead) => isOpen(lead) && !lead.firstReply)
        .length,
      label: "waiting for a first call",
    },
    clients: {
      count: data.clients.filter(
        (client) => needsFlag(client) && !client.flagPlan,
      ).length,
      label: "need a plan",
    },
    reports: {
      count: data.clients.filter(reportLocked).length,
      label: "need a note",
    },
    work: {
      count: data.gates.filter((gate) => gate.status === "Waiting").length,
      label: "waiting for approval",
    },
    automations: {
      count: data.automations.filter((item) => item.state === "Failed").length,
      label: "failed",
    },
  };
}

export default function Nav({ onNavigate }: { onNavigate?: () => void }) {
  const route = useRoute();
  const role = useVela((state) => state.viewer.role);
  const views = allowedViews(role);
  const counts = useCounts();
  const current = route?.view ?? homeView(role);

  return (
    <div className="flex h-full flex-col gap-5 px-3 pt-4 pb-3">
      <div className="flex items-center gap-2.5 px-2">
        <Logo className="size-9" />
        <span className="flex flex-col gap-0.5">
          <span className="text-[16px] leading-tight font-bold tracking-[-0.01em]">
            Vela OS
          </span>
          <span className="caption-style text-subtle">Prototype</span>
        </span>
      </div>
      <nav
        aria-label="Main"
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto"
      >
        {SECTIONS.map((section) => {
          const items = section.views.filter((view) => views.includes(view));
          if (!items.length) return null;
          return (
            <div
              key={section.label || "home"}
              className="flex flex-col gap-0.5"
            >
              {section.label && (
                <span className="caption-style text-subtle px-2.5 pb-1">
                  {section.label}
                </span>
              )}
              {items.map((view) => {
                const Icon = VIEW_ICONS[view];
                const count = role === "delivery" ? undefined : counts[view];
                return (
                  <Button
                    key={view}
                    variant="nav"
                    size="none"
                    data-active={current === view}
                    aria-current={current === view ? "page" : undefined}
                    className="h-9 gap-2.5 px-2.5 text-[14px]"
                    onClick={() => {
                      go(view);
                      onNavigate?.();
                    }}
                  >
                    <Icon aria-hidden className="size-[18px]" />
                    <span className="flex-1 text-left">
                      {VIEW_LABELS[view]}
                    </span>
                    {count && count.count > 0 && (
                      <span className="caption-style text-soft tabular-nums">
                        {count.count}
                        <span className="sr-only"> {count.label}</span>
                      </span>
                    )}
                  </Button>
                );
              })}
            </div>
          );
        })}
      </nav>
      <ViewerSwitch />
    </div>
  );
}
