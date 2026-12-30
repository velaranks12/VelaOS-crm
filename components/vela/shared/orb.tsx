"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

type OrbProps = {
  percent: number;
  value: string;
  caption: string;
  label: string;
  className?: string;
};

export default function Orb({
  percent,
  value,
  caption,
  label,
  className,
}: OrbProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const level = Math.min(100, Math.max(0, percent));
  const top = 146 - (level / 100) * 132;
  return (
    <svg
      viewBox="0 0 160 160"
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(level)}
      aria-valuetext={`${value}, ${caption}`}
      className={cn("size-36 shrink-0", className)}
    >
      <defs>
        <radialGradient id={`${id}glass`} cx="42%" cy="30%" r="78%">
          <stop offset="0" stopColor="#1d3a28" />
          <stop offset="0.5" stopColor="#0a1710" />
          <stop offset="1" stopColor="#030805" />
        </radialGradient>
        <linearGradient id={`${id}fill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f9a55" />
          <stop offset="0.4" stopColor="#1c6b3a" />
          <stop offset="1" stopColor="#0d3a20" />
        </linearGradient>
        <radialGradient id={`${id}rim`} cx="50%" cy="96%" r="70%">
          <stop offset="0" stopColor="#8df5a8" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#5cd87b" stopOpacity="0.35" />
          <stop offset="0.7" stopColor="#5cd87b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}shine`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}clip`}>
          <circle cx="80" cy="80" r="66" />
        </clipPath>
      </defs>
      <circle cx="80" cy="80" r="74" fill="#5cd87b" fillOpacity="0.1" />
      <circle cx="80" cy="80" r="70" fill={`url(#${id}glass)`} />
      <g clipPath={`url(#${id}clip)`}>
        {level > 0 && (
          <>
            <path
              d={`M0 ${top} C 30 ${top - 7}, 54 ${top + 7}, 82 ${top} S 134 ${top - 6}, 160 ${top} V160 H0 Z`}
              fill={`url(#${id}fill)`}
            />
            <path
              d={`M0 ${top} C 30 ${top - 7}, 54 ${top + 7}, 82 ${top} S 134 ${top - 6}, 160 ${top}`}
              fill="none"
              stroke="#8df5a8"
              strokeWidth="1.5"
            />
          </>
        )}
        <circle
          cx="80"
          cy="80"
          r="66"
          fill="none"
          stroke={`url(#${id}rim)`}
          strokeWidth="9"
        />
      </g>
      <ellipse cx="66" cy="32" rx="32" ry="13" fill={`url(#${id}shine)`} />
      <circle
        cx="80"
        cy="80"
        r="69.500"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.22"
      />
      <text
        x="80"
        y="88"
        textAnchor="middle"
        strokeWidth="4"
        strokeOpacity="0.7"
        className="fill-white stroke-[#0b2215] text-[30px] font-bold tracking-[-0.03em] [paint-order:stroke]"
      >
        {value}
      </text>
      <text
        x="80"
        y="107"
        textAnchor="middle"
        strokeWidth="3"
        strokeOpacity="0.7"
        className="fill-white stroke-[#0b2215] text-[13px] font-medium [paint-order:stroke]"
      >
        {caption}
      </text>
    </svg>
  );
}
