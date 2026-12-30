"use client";

import { useState } from "react";
import Button from "@/components/_ui/button";
import { Kbd } from "@/components/_ui/command";
import { Sheet, SheetContent, SheetTitle } from "@/components/_ui/sheet";
import { useVela } from "@/stores/vela-store";
import MenuIcon from "@/public/assets/images/_common/menu.svg";
import SearchIcon from "@/public/assets/images/_common/search.svg";
import Logo from "../shared/logo";
import RunningTimer from "../shared/running-timer";
import LookToggle from "./look-toggle";
import Nav from "./nav";

export default function Topbar() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex h-16 shrink-0 items-center gap-2 px-4 sm:px-6">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Open menu"
        className="-ml-1 lg:hidden"
        onClick={() => setOpen(true)}
      >
        <MenuIcon aria-hidden className="size-5" />
      </Button>
      <Logo className="size-7 lg:hidden" />
      <Button
        variant="secondary"
        size="none"
        className="text-subtle ml-auto h-10 min-w-0 flex-1 justify-start gap-2.5 px-4 text-[14px] font-normal sm:max-w-105 lg:ml-0"
        onClick={() => useVela.setState({ commandOpen: true })}
      >
        <SearchIcon aria-hidden className="size-3.5" />
        <span className="flex-1 truncate text-left">Search or ask</span>
        <span className="hidden gap-1 sm:flex">
          <Kbd>Ctrl</Kbd>
          <Kbd>K</Kbd>
        </span>
      </Button>
      <div className="flex items-center gap-1 lg:ml-auto">
        <RunningTimer />
        <LookToggle name="team" />
      </div>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="left"
          aria-describedby={undefined}
          className="page-ground w-70"
        >
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <Nav onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
