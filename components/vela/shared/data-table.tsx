"use client";

import { useState, type ReactNode } from "react";
import Button from "@/components/_ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/_ui/table";
import { cn } from "@/lib/utils";
import ArrowUpIcon from "@/public/assets/images/vela/arrow-up.svg";

export type Column<Row> = {
  key: string;
  label: string;
  sort?: (row: Row) => string | number;
  cell: (row: Row) => ReactNode;
  hide?: "sm" | "md" | "lg";
  right?: boolean;
};

type DataTableProps<Row> = {
  label: string;
  rows: Row[];
  columns: Column<Row>[];
  rowKey: (row: Row) => string;
  onOpen?: (row: Row) => void;
  noMatch?: { text: string; onClear: () => void };
};

const HIDE = {
  sm: "hidden sm:table-cell",
  md: "hidden md:table-cell",
  lg: "hidden lg:table-cell",
};

export default function DataTable<Row>({
  label,
  rows,
  columns,
  rowKey,
  onOpen,
  noMatch,
}: DataTableProps<Row>) {
  const [sort, setSort] = useState<{ key: string; down: boolean } | null>(null);
  const active = columns.find((column) => column.key === sort?.key);
  const sorted = active?.sort
    ? [...rows].sort((a, b) => {
        const left = active.sort!(a);
        const right = active.sort!(b);
        const order =
          typeof left === "number" && typeof right === "number"
            ? left - right
            : String(left).localeCompare(String(right));
        return sort?.down ? -order : order;
      })
    : rows;

  if (!rows.length && noMatch) {
    return (
      <div className="flex flex-col items-center gap-3 px-5 py-12 text-center">
        <h3>Nothing matches</h3>
        <p className="text-subtle">{noMatch.text}</p>
        <Button variant="subtle" onClick={noMatch.onClear}>
          Clear filters
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <Table aria-label={label}>
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead
                key={column.key}
                aria-sort={
                  sort?.key === column.key
                    ? sort.down
                      ? "descending"
                      : "ascending"
                    : undefined
                }
                className={cn(
                  "first:pl-5 last:pr-5",
                  column.right && "text-right",
                  column.hide && HIDE[column.hide],
                )}
              >
                {column.sort ? (
                  <Button
                    variant="ghost"
                    size="none"
                    className="h-7 rounded-md font-normal hover:bg-transparent"
                    onClick={() =>
                      setSort((current) =>
                        current?.key !== column.key
                          ? { key: column.key, down: false }
                          : current.down
                            ? null
                            : { key: column.key, down: true },
                      )
                    }
                  >
                    {column.label}
                    <ArrowUpIcon
                      aria-hidden
                      className={cn(
                        "size-3 transition-[opacity,rotate] duration-150",
                        sort?.key === column.key ? "opacity-100" : "opacity-0",
                        sort?.key === column.key && sort.down && "rotate-180",
                      )}
                    />
                  </Button>
                ) : (
                  column.label
                )}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {sorted.map((row) => (
            <TableRow
              key={rowKey(row)}
              onClick={
                onOpen
                  ? (event) => {
                      const target = event.target as HTMLElement;
                      if (
                        !target.closest("button, a, input, [role=combobox]")
                      ) {
                        onOpen(row);
                      }
                    }
                  : undefined
              }
              className={cn(
                "last:border-b-0",
                onOpen && "hover:bg-hover cursor-pointer",
              )}
            >
              {columns.map((column) => (
                <TableCell
                  key={column.key}
                  className={cn(
                    "h-15 first:w-full first:max-w-0 first:min-w-40 first:pl-5 last:pr-5 md:first:w-auto md:first:max-w-none",
                    column.right && "text-right tabular-nums",
                    column.hide && HIDE[column.hide],
                  )}
                >
                  {column.cell(row)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function RowName({
  name,
  note,
  onOpen,
}: {
  name: string;
  note?: ReactNode;
  onOpen?: () => void;
}) {
  return (
    <span className="flex min-w-0 flex-col items-start gap-0.5">
      {onOpen ? (
        <Button
          variant="link"
          size="none"
          className="block max-w-full truncate rounded-sm text-[14px] leading-[1.4] no-underline hover:underline"
          onClick={onOpen}
        >
          {name}
        </Button>
      ) : (
        <span className="max-w-full truncate font-semibold">{name}</span>
      )}
      {note && (
        <span className="caption-style text-subtle max-w-full truncate">
          {note}
        </span>
      )}
    </span>
  );
}
