import type { ComponentType, SVGProps } from "react";
import Tag from "@/components/_ui/tag";
import Sparkline from "@/components/_common/sparkline";
import type { Company } from "@/data/companies";
import { companyActivity } from "@/lib/companies";
import { TREND_LABELS, trendDirection, trendStatus } from "@/lib/status";
import CursorClickIcon from "@/public/assets/images/companies/detail/cursor-click.svg";
import MailIcon from "@/public/assets/images/companies/detail/mail-03.svg";
import CalendarIcon from "@/public/assets/images/companies/detail/calendar.svg";
import PhoneCallIcon from "@/public/assets/images/companies/detail/phone-call.svg";

type ActivityTrendProps = {
  company: Company;
};

type Stat = {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  label: string;
  value: number;
};

export default function ActivityTrend({ company }: ActivityTrendProps) {
  const activity = companyActivity(company);
  const direction = trendDirection(company.trend);
  const stats: Stat[] = [
    { icon: CursorClickIcon, label: "Total touches", value: activity.touches },
    { icon: MailIcon, label: "Emails", value: activity.emails },
    { icon: CalendarIcon, label: "Meetings", value: activity.meetings },
    { icon: PhoneCallIcon, label: "Calls & notes", value: activity.calls },
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <div className="flex items-baseline gap-[3px]">
          <span className="block text-[24px] leading-none tabular-nums">{activity.total}</span>
          <Sparkline values={company.trend} className="h-[22px]" />
          {direction && (
            <Tag tone={trendStatus(company.trend)} className="ml-2">
              {TREND_LABELS[direction]}
            </Tag>
          )}
        </div>
        <span className="caption-style block text-soft">
          Spikes around QBR prep and renewal review
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col gap-3 rounded-lg border border-line-strong p-[11px]"
          >
            <span className="caption-style flex items-center gap-1 text-soft">
              <stat.icon aria-hidden className="size-3 shrink-0" />
              {stat.label}
            </span>
            <span className="lead-style block">{stat.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
