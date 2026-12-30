import Tag from "@/components/_ui/tag";
import SegmentBar from "@/components/_common/segment-bar";
import type { Company } from "@/data/companies";
import { companyHealth } from "@/lib/companies";
import { STATUS_LABELS, scoreStatus } from "@/lib/status";

type PipelineHealthProps = {
  company: Company;
};

export default function PipelineHealth({ company }: PipelineHealthProps) {
  const health = companyHealth(company);
  const status = scoreStatus(company.winProbability);
  const stages = [
    { label: "Discovery", value: health.discovery },
    { label: "Evaluation", value: health.evaluation },
    { label: "Procurement", value: health.procurement },
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <span className="block text-[28px] leading-none font-semibold tabular-nums">
            {company.winProbability}%
          </span>
          <Tag tone={status}>{STATUS_LABELS[status]}</Tag>
        </div>
        <span className="caption-style block text-soft">
          Win probability across all open deals
        </span>
      </div>
      <div className="flex flex-col gap-3">
        {stages.map((stage) => (
          <div key={stage.label} className="flex flex-col gap-2">
            <div className="caption-style flex items-center justify-between">
              <span>{stage.label}</span>
              <span>{stage.value}%</span>
            </div>
            <SegmentBar
              label={stage.label}
              percent={stage.value}
              segments={63}
              status="neutral"
              className="h-3 w-full border border-white/4 px-px"
              segmentClassName="h-2"
              trackClassName="bg-white/8"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
