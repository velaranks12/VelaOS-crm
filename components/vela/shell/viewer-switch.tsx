"use client";

import Button from "@/components/_ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/_ui/dropdown-menu";
import { go } from "@/hooks/use-route";
import { homeView } from "@/lib/vela/access";
import { setViewer, useVela } from "@/stores/vela-store";
import ChevronDownIcon from "@/public/assets/images/_common/chevron-down.svg";
import CheckIcon from "@/public/assets/images/vela/check.svg";
import { Initials } from "../shared/person";
import { VIEWERS } from "./viewers";

export default function ViewerSwitch() {
  const viewer = useVela((state) => state.viewer);
  const people = useVela((state) => state.data.people);
  const clients = useVela((state) => state.data.clients);
  const client = clients.find((item) => item.id === viewer.clientId);
  const person = people.find((item) => item.id === viewer.personId);
  const isClient = viewer.role === "client";
  const name = isClient ? (client?.contact ?? "Client") : (person?.name ?? "");
  const note = isClient ? (client?.company ?? "") : (person?.title ?? "");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="item"
          size="none"
          className="border-border bg-hover items-center gap-2.5 border p-2"
        >
          <Initials name={name} className="size-8" />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="sr-only">Viewing as</span>
            <span className="truncate text-[14px] leading-tight font-semibold">
              {name}
            </span>
            <span className="caption-style text-subtle truncate">{note}</span>
          </span>
          <ChevronDownIcon aria-hidden className="text-subtle size-3" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side="top" className="w-60">
        <div className="caption-style text-subtle px-2 pt-1.5 pb-2">
          See Vela OS the way each person sees it
        </div>
        {VIEWERS.map((item) => {
          const each = people.find((entry) => entry.id === item.personId);
          const selected = !isClient && viewer.personId === item.personId;
          return (
            <DropdownMenuItem
              key={item.personId}
              onSelect={() => {
                setViewer({ role: item.role, personId: item.personId });
                go(homeView(item.role));
              }}
            >
              <span className="flex-1 truncate">{each?.name}</span>
              <span className="text-subtle">{item.label}</span>
              {selected && <CheckIcon aria-hidden className="size-3.5" />}
            </DropdownMenuItem>
          );
        })}
        <DropdownMenuItem
          onSelect={() => {
            setViewer({ role: "client" });
            go("portal");
          }}
        >
          <span className="flex-1 truncate">
            {client?.contact ?? "A client"}
          </span>
          <span className="text-subtle">Client</span>
          {isClient && <CheckIcon aria-hidden className="size-3.5" />}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
