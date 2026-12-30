"use client";

import { useId, useState, type KeyboardEvent, type PointerEvent } from "react";
import useMeasure from "react-use-measure";
import Button from "@/components/_ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/_ui/table";

type LineChartProps = {
  name: string;
  values: number[];
  labels: string[];
  period?: string;
  startLine?: { value: number; label: string };
};

const HEIGHT = 220;
const PAD = { top: 26, right: 44, bottom: 28, left: 36 };

function niceTop(max: number) {
  const step = max <= 10 ? 5 : max <= 40 ? 10 : max <= 100 ? 25 : 50;
  return { step, top: Math.ceil((max * 1.05) / step) * step };
}

export default function LineChart({
  name,
  values,
  labels,
  period = "Month",
  startLine,
}: LineChartProps) {
  const [ref, bounds] = useMeasure();
  const [active, setActive] = useState<number | null>(null);
  const [asTable, setAsTable] = useState(false);
  const gradient = useId().replace(/[^a-zA-Z0-9]/g, "");
  const width = Math.max(260, bounds.width);
  const { step, top } = niceTop(Math.max(...values, startLine?.value ?? 0, 1));
  const innerWidth = width - PAD.left - PAD.right;
  const innerHeight = HEIGHT - PAD.top - PAD.bottom;
  const x = (index: number) =>
    PAD.left +
    (values.length > 1 ? (index / (values.length - 1)) * innerWidth : 0);
  const y = (value: number) =>
    PAD.top + innerHeight - (value / top) * innerHeight;
  const line = values
    .map((value, index) => `${index ? "L" : "M"}${x(index)} ${y(value)}`)
    .join(" ");
  const last = values.length - 1;
  const ticks = Array.from(
    { length: top / step + 1 },
    (_, index) => index * step,
  );
  const tipX =
    active === null ? 0 : Math.min(width - 62, Math.max(62, x(active)));

  function onMove(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const position = (event.clientX - box.left - PAD.left) / innerWidth;
    setActive(Math.min(last, Math.max(0, Math.round(position * last))));
  }

  function onKeyDown(event: KeyboardEvent<SVGSVGElement>) {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const move = event.key === "ArrowRight" ? 1 : -1;
      setActive((current) =>
        Math.min(
          last,
          Math.max(0, (current ?? (move > 0 ? -1 : last + 1)) + move),
        ),
      );
    }
    if (event.key === "Escape") setActive(null);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <span className="caption-style text-subtle">{name}</span>
        <Button
          variant="ghost"
          size="sm"
          aria-pressed={asTable}
          onClick={() => setAsTable((value) => !value)}
        >
          {asTable ? "Show chart" : "Show table"}
        </Button>
      </div>
      {asTable ? (
        <Table aria-label={name}>
          <TableHeader>
            <TableRow>
              <TableHead>{period}</TableHead>
              <TableHead className="text-right">{name}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {values.map((value, index) => (
              <TableRow key={labels[index]}>
                <TableCell className="h-9">{labels[index]}</TableCell>
                <TableCell className="h-9 text-right tabular-nums">
                  {value}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <div ref={ref} className="w-full">
          <svg
            width={width}
            height={HEIGHT}
            tabIndex={0}
            role="img"
            aria-label={`${name}: ${values
              .map((value, index) => `${labels[index]} ${value}`)
              .join(
                ", ",
              )}. Use the left and right arrow keys to read each point.`}
            className="outline-ring block max-w-full touch-pan-y rounded-lg focus-visible:outline-2"
            onPointerMove={onMove}
            onPointerLeave={() => setActive(null)}
            onKeyDown={onKeyDown}
            onBlur={() => setActive(null)}
          >
            <defs>
              <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--series)" stopOpacity="0.24" />
                <stop offset="1" stopColor="var(--series)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={PAD.left}
                  x2={width - PAD.right}
                  y1={y(tick)}
                  y2={y(tick)}
                  className="stroke-border"
                />
                <text
                  x={PAD.left - 10}
                  y={y(tick) + 4}
                  textAnchor="end"
                  className="fill-subtle text-[13px] tabular-nums"
                >
                  {tick}
                </text>
              </g>
            ))}
            {startLine && (
              <g>
                <line
                  x1={PAD.left}
                  x2={width - PAD.right}
                  y1={y(startLine.value)}
                  y2={y(startLine.value)}
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  className="stroke-series-before"
                />
                <text
                  x={width - PAD.right}
                  y={y(startLine.value) + 16}
                  textAnchor="end"
                  className="fill-subtle text-[13px]"
                >
                  {startLine.label}: {startLine.value}
                </text>
              </g>
            )}
            <path
              d={`${line} L${x(last)} ${y(0)} L${x(0)} ${y(0)} Z`}
              fill={`url(#${gradient})`}
            />
            <path
              d={line}
              fill="none"
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
              className="stroke-series"
            />
            {labels.map((label, index) =>
              labels.length > 7 && width < 420 && index % 2 ? null : (
                <text
                  key={label}
                  x={x(index)}
                  y={HEIGHT - 8}
                  textAnchor="middle"
                  className="fill-subtle text-[13px]"
                >
                  {label}
                </text>
              ),
            )}
            <circle
              cx={x(last)}
              cy={y(values[last])}
              r="4.500"
              strokeWidth="2"
              className="fill-series stroke-card"
            />
            {active === null && (
              <text
                x={x(last) + 10}
                y={y(values[last]) + 5}
                className="fill-foreground text-[14px] font-bold"
              >
                {values[last]}
              </text>
            )}
            {active !== null && (
              <g aria-hidden>
                <line
                  x1={x(active)}
                  x2={x(active)}
                  y1={PAD.top}
                  y2={y(0)}
                  className="stroke-line-strong"
                />
                <circle
                  cx={x(active)}
                  cy={y(values[active])}
                  r="5"
                  strokeWidth="2"
                  className="fill-series stroke-card"
                />
                <rect
                  x={tipX - 58}
                  y="0"
                  width="116"
                  height="26"
                  rx="7"
                  className="fill-popover stroke-line-strong"
                />
                <text
                  x={tipX}
                  y="17"
                  textAnchor="middle"
                  className="fill-foreground text-[13px] font-semibold"
                >
                  {labels[active]}: {values[active]}
                </text>
              </g>
            )}
          </svg>
        </div>
      )}
    </div>
  );
}
