"use client";

import { useEffect, useState } from "react";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Kbd,
} from "@/components/_ui/command";
import { go } from "@/hooks/use-route";
import {
  VIEW_LABELS,
  allowedViews,
  canOpen,
  homeView,
  visibleLeads,
} from "@/lib/vela/access";
import { SAMPLE_QUESTIONS, answer } from "@/lib/vela/answers";
import { nextMoves } from "@/lib/vela/rules";
import { setLook, setViewer, useVela } from "@/stores/vela-store";
import ClientIcon from "@/public/assets/images/vela/clients.svg";
import PlusIcon from "@/public/assets/images/_common/plus.svg";
import QuestionIcon from "@/public/assets/images/_common/search.svg";
import MoonIcon from "@/public/assets/images/vela/moon.svg";
import TeamIcon from "@/public/assets/images/vela/team.svg";
import PipelineIcon from "@/public/assets/images/vela/pipeline.svg";
import { VIEW_ICONS } from "./nav";
import { VIEWERS } from "./viewers";

function Menu() {
  const [query, setQuery] = useState("");
  const data = useVela((state) => state.data);
  const viewer = useVela((state) => state.viewer);
  const teamLook = useVela((state) => state.teamLook);
  const { role, personId } = viewer;
  const reply = answer(query, data, role, personId);
  const text = query.trim().toLowerCase();
  const match = (label: string) => !text || label.toLowerCase().includes(text);
  const leads = visibleLeads(data.leads, role, personId);
  const move = nextMoves(data, role, personId)[0];

  const foundClients =
    text && canOpen(role, "clients")
      ? data.clients.filter((client) =>
          match(`${client.company} ${client.contact}`),
        )
      : [];
  const foundLeads = text
    ? leads.filter((lead) => match(`${lead.company} ${lead.contact}`))
    : [];

  function run(action: () => void) {
    useVela.setState({ commandOpen: false });
    action();
  }

  const actions = [
    ...(canOpen(role, "pipeline")
      ? [
          {
            label: "Add a lead",
            run: () => {
              go("pipeline");
              useVela.setState({ leadFormOpen: true });
            },
          },
        ]
      : []),
    ...(canOpen(role, "work")
      ? [
          {
            label: "Add a task",
            run: () => {
              go("work");
              useVela.setState({ taskFormOpen: true });
            },
          },
        ]
      : []),
  ].filter((item) => match(item.label));

  const pages = [
    ...allowedViews(role).map((view) => ({
      label: VIEW_LABELS[view],
      to: view as string,
      Icon: VIEW_ICONS[view],
    })),
    ...(canOpen(role, "pipeline")
      ? [{ label: "Territories", to: "territories", Icon: VIEW_ICONS.pipeline }]
      : []),
    ...(canOpen(role, "work")
      ? [{ label: "Approvals", to: "approvals", Icon: VIEW_ICONS.work }]
      : []),
  ].filter((page) => match(page.label));

  const people = VIEWERS.map((item) => ({
    ...item,
    text: `View as ${data.people.find((person) => person.id === item.personId)?.name}, ${item.label.toLowerCase()}`,
  })).filter((item) => text && match(item.text));

  return (
    <Command shouldFilter={false} label="Search or ask">
      <CommandInput
        value={query}
        onValueChange={setQuery}
        placeholder="Search, jump to a page, or ask a question"
        aria-label="Search or ask a question"
      />
      <CommandList>
        <CommandEmpty>
          Nothing found. Try a company name, or ask who is at risk.
        </CommandEmpty>
        {reply && (
          <CommandGroup heading="Answer">
            <div className="px-2.5 pt-1 pb-2">
              <p>{reply.text}</p>
            </div>
            {reply.links.map((link) => (
              <CommandItem
                key={link.to + link.label}
                value={`answer-${link.label}`}
                onSelect={() => run(() => go(link.to))}
              >
                {link.label}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {!text && move && (
          <CommandGroup heading="Do this first">
            <CommandItem
              value="next-move"
              onSelect={() => run(() => go(move.to))}
            >
              <span className="truncate">{move.title}</span>
            </CommandItem>
          </CommandGroup>
        )}
        {!text && role !== "client" && role !== "delivery" && (
          <CommandGroup heading="Ask">
            {SAMPLE_QUESTIONS.filter((question) =>
              answer(question, data, role, personId),
            )
              .slice(0, 3)
              .map((question) => (
                <CommandItem
                  key={question}
                  value={question}
                  onSelect={() => setQuery(question)}
                >
                  <QuestionIcon aria-hidden className="size-4" />
                  {question}
                </CommandItem>
              ))}
          </CommandGroup>
        )}
        {actions.length > 0 && (
          <CommandGroup heading="Do">
            {actions.map((item) => (
              <CommandItem
                key={item.label}
                value={item.label}
                onSelect={() => run(item.run)}
              >
                <PlusIcon aria-hidden className="size-4" />
                {item.label}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {pages.length > 0 && (
          <CommandGroup heading="Go to">
            {pages.map(({ label, to, Icon }) => (
              <CommandItem
                key={to}
                value={`page-${label}`}
                onSelect={() => run(() => go(to))}
              >
                <Icon aria-hidden className="size-4" />
                {label}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {foundClients.length > 0 && (
          <CommandGroup heading="Clients">
            {foundClients.map((client) => (
              <CommandItem
                key={client.id}
                value={`client-${client.id}`}
                onSelect={() => run(() => go(`client-${client.id}`))}
              >
                <ClientIcon aria-hidden className="size-4" />
                <span className="flex-1 truncate">{client.company}</span>
                <span className="text-subtle">{client.contact}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {foundLeads.length > 0 && (
          <CommandGroup heading="Leads">
            {foundLeads.map((lead) => (
              <CommandItem
                key={lead.id}
                value={`lead-${lead.id}`}
                onSelect={() => run(() => go(`lead-${lead.id}`))}
              >
                <PipelineIcon aria-hidden className="size-4" />
                <span className="flex-1 truncate">{lead.company}</span>
                <span className="text-subtle">{lead.stage}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {people.length > 0 && (
          <CommandGroup heading="View as">
            {people.map((item) => (
              <CommandItem
                key={item.personId}
                value={item.text}
                onSelect={() =>
                  run(() => {
                    setViewer({ role: item.role, personId: item.personId });
                    go(homeView(item.role));
                  })
                }
              >
                <TeamIcon aria-hidden className="size-4" />
                {item.text}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {match("Switch light and dark colors") && (
          <CommandGroup heading="Look">
            <CommandItem
              value="look"
              onSelect={() =>
                run(() =>
                  setLook("team", teamLook === "dark" ? "light" : "dark"),
                )
              }
            >
              <MoonIcon aria-hidden className="size-4" />
              Switch to {teamLook === "dark" ? "light" : "dark"} colors
            </CommandItem>
          </CommandGroup>
        )}
      </CommandList>
      <CommandFooter className="hidden sm:flex">
        <span className="flex items-center gap-1.5">
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd> Move
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>↵</Kbd> Open
        </span>
        <span className="ml-auto">Answers use written rules, not AI</span>
      </CommandFooter>
    </Command>
  );
}

export default function CommandMenu() {
  const open = useVela((state) => state.commandOpen);
  const role = useVela((state) => state.viewer.role);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        useVela.setState((state) => ({ commandOpen: !state.commandOpen }));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (role === "client") return null;

  return (
    <CommandDialog
      open={open}
      onOpenChange={(commandOpen) => useVela.setState({ commandOpen })}
      title="Search or ask"
      description="Jump to a page, find a lead or client, or ask a question"
    >
      <Menu />
    </CommandDialog>
  );
}
