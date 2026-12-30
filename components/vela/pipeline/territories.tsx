"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/_ui/table";
import { AREAS, TRADES } from "@/data/vela";
import { isOpen, territoryHolder } from "@/lib/vela/rules";
import { useVela } from "@/stores/vela-store";
import CheckIcon from "@/public/assets/images/vela/check.svg";
import Panel from "../shared/panel";

export default function Territories() {
  const clients = useVela((state) => state.data.clients);
  const leads = useVela((state) => state.data.leads);

  return (
    <Panel
      title="One company per trade in each area"
      note="Check here before you promise anyone a town."
      flush
    >
      <div className="overflow-x-auto">
        <Table aria-label="Territories by trade and area">
          <TableHeader>
            <TableRow>
              <TableHead className="bg-card sticky left-0 pl-5">
                Trade
              </TableHead>
              {AREAS.map((area) => (
                <TableHead key={area}>{area}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {TRADES.map((trade) => (
              <TableRow key={trade} className="last:border-b-0">
                <TableHead
                  scope="row"
                  className="bg-card text-foreground sticky left-0 pl-5 text-[14px]"
                >
                  {trade}
                </TableHead>
                {AREAS.map((area) => {
                  const holder = territoryHolder(clients, trade, area);
                  const talking = leads.filter(
                    (lead) =>
                      isOpen(lead) &&
                      lead.trade === trade &&
                      lead.area === area,
                  ).length;
                  return (
                    <TableCell key={area} className="h-14">
                      {holder ? (
                        <span className="flex items-center gap-1.5 font-semibold">
                          <CheckIcon
                            aria-hidden
                            className="text-status-good size-3.5"
                          />
                          {holder.company.split(" ").slice(0, 2).join(" ")}
                        </span>
                      ) : talking ? (
                        <span className="text-soft">Talking to {talking}</span>
                      ) : (
                        <span className="text-subtle">Open</span>
                      )}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Panel>
  );
}
