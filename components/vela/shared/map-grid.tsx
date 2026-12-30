import { topThree } from "@/lib/vela/rules";
import { cn } from "@/lib/utils";

const BANDS = [
  { max: 3, label: "Top 3", className: "bg-map-1 text-map-1-text" },
  { max: 10, label: "4 to 10", className: "bg-map-2 text-map-2-text" },
  { max: 15, label: "11 to 15", className: "bg-map-3 text-map-3-text" },
  { max: 99, label: "16 or lower", className: "bg-map-4 text-map-4-text" },
];

function band(rank: number) {
  return BANDS.find((item) => rank <= item.max) ?? BANDS[3];
}

export function MapLegend() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2">
      {BANDS.map((item) => (
        <li
          key={item.label}
          className="caption-style text-subtle flex items-center gap-1.5"
        >
          <span className={cn("size-3 rounded-[3px]", item.className)} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

export default function MapGrid({
  title,
  grid,
}: {
  title: string;
  grid: number[];
}) {
  return (
    <figure className="flex min-w-0 flex-1 flex-col gap-2.5">
      <figcaption className="flex flex-col gap-0.5">
        <span className="font-semibold">{title}</span>
        <span className="caption-style text-subtle">
          {topThree(grid)} of {grid.length} spots in the top 3
        </span>
      </figcaption>
      <ul className="grid grid-cols-5 gap-1">
        {grid.map((rank, index) => (
          <li
            key={index}
            className={cn(
              "flex aspect-square items-center justify-center rounded-md text-[14px] leading-none font-semibold",
              band(rank).className,
            )}
          >
            <span className="sr-only">Map spot {index + 1}, position </span>
            {rank}
          </li>
        ))}
      </ul>
    </figure>
  );
}
