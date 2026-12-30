"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { go, useRoute } from "@/hooks/use-route";
import { VIEW_LABELS, canOpen, homeView, type View } from "@/lib/vela/access";
import { useVela } from "@/stores/vela-store";
import Portal from "./portal/portal";
import Automations from "./screens/automations";
import Clients from "./screens/clients";
import Pipeline from "./screens/pipeline";
import Reports from "./screens/reports";
import Scoreboard from "./screens/scoreboard";
import Setup from "./screens/setup";
import Team from "./screens/team";
import Today from "./screens/today";
import Work from "./screens/work";
import { Skeleton } from "./shared/screen";
import CommandMenu from "./shell/command";
import Nav from "./shell/nav";
import PreviewBar from "./shell/preview-bar";
import ToastRegion from "./shell/toast";
import Topbar from "./shell/topbar";

const SCREENS: Record<View, () => React.ReactNode> = {
  today: Today,
  pipeline: Pipeline,
  scoreboard: Scoreboard,
  clients: Clients,
  reports: Reports,
  work: Work,
  team: Team,
  automations: Automations,
  setup: Setup,
  portal: Portal,
};

const noop = () => () => {};

export default function App() {
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  if (!mounted) {
    return (
      <div className="page-ground min-h-dvh p-6">
        <div className="mx-auto max-w-6xl">
          <Skeleton />
        </div>
      </div>
    );
  }
  return <Frame />;
}

function Frame() {
  const route = useRoute();
  const main = useRef<HTMLElement>(null);
  const role = useVela((state) => state.viewer.role);
  const teamLook = useVela((state) => state.teamLook);
  const portalLook = useVela((state) => state.portalLook);
  const allowed = route && canOpen(role, route.view);
  const view = allowed ? route.view : homeView(role);
  const look = view === "portal" ? portalLook : teamLook;
  const Current = SCREENS[view];
  const place = `${view}-${view === "clients" || view === "reports" ? (route?.id ?? "") : ""}`;

  useEffect(() => {
    document.documentElement.dataset.look = look;
  }, [look]);

  useEffect(() => {
    if (!allowed && window.location.hash) go(homeView(role));
  }, [allowed, role]);

  useEffect(() => {
    main.current?.scrollTo(0, 0);
  }, [place]);

  if (view === "portal") {
    return (
      <>
        <main ref={main} className="page-ground h-dvh overflow-y-auto">
          <Portal />
        </main>
        <CommandMenu />
        <ToastRegion />
        <PreviewBar />
      </>
    );
  }

  return (
    <div className="page-ground flex h-dvh overflow-hidden">
      <aside className="border-border hidden w-59 shrink-0 border-r lg:block">
        <Nav />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main
          ref={main}
          aria-label={VIEW_LABELS[view]}
          className="min-h-0 flex-1 overflow-y-auto px-4 pb-24 sm:px-6"
        >
          <div className="mx-auto max-w-[1240px]">
            <Current key={place} />
          </div>
        </main>
      </div>
      <CommandMenu />
      <ToastRegion />
      <PreviewBar />
    </div>
  );
}
