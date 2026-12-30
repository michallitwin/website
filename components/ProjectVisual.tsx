import type { Content } from "@/lib/content";

type Visual = Content["projects"]["projects"][number]["visual"];

export function ProjectVisual({ visual }: { visual: Visual }) {
  return (
    <div className={`relative grid place-items-center ${visual.type === "flow" ? "aspect-[16/10]" : "sm:aspect-[16/10]"} overflow-hidden rounded-xl border border-line bg-inset bg-[radial-gradient(var(--line)_1.2px,transparent_1.2px)] bg-size-[34px_34px] p-6`}>
      {visual.type === "flow" ? <Flow visual={visual} /> : <Metrics visual={visual} />}
    </div>
  );
}

function Flow({ visual }: { visual: Extract<Visual, { type: "flow" }> }) {
  const box = "rounded-lg border border-line bg-bg px-2.5 py-2 text-center text-[11px] font-medium sm:px-4 sm:text-[13px]";
  return (
    <div className="relative size-full">
      <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <g fill="none" strokeWidth="2" vectorEffect="non-scaling-stroke">
          <path d="M12 38H88" stroke="var(--fg)" vectorEffect="non-scaling-stroke" />
          <path d="M44 38V62H24V80M56 38V62H76V80" stroke="var(--orange)" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      <span className={`${box} absolute top-[38%] left-0 -translate-y-1/2`}>{visual.input}</span>
      <span className="absolute top-[38%] left-1/2 -translate-1/2 rounded-xl border border-violet bg-bg px-3 py-3 text-[13px] font-semibold shadow-[0_0_40px_-8px_var(--violet)] sm:px-6 sm:py-4 sm:text-base">
        {visual.core}
      </span>
      <span className={`${box} absolute top-[38%] right-0 -translate-y-1/2`}>{visual.output}</span>
      <span className={`${box} absolute top-[82%] left-[24%] -translate-1/2 whitespace-nowrap`}>{visual.tools[0]}</span>
      <span className={`${box} absolute top-[82%] left-[76%] -translate-1/2 whitespace-nowrap`}>{visual.tools[1]}</span>
    </div>
  );
}

function Metrics({ visual }: { visual: Extract<Visual, { type: "metrics" }> }) {
  return (
    <div className="w-full max-w-md">
      <p className="eyebrow text-[10px]">{visual.caption}</p>
      <dl className="mt-3 grid gap-2.5 sm:mt-5 sm:gap-6">
        {visual.metrics.map((metric, i) => (
          <div key={metric.name}>
            <div className="flex items-baseline justify-between">
              <dt className="text-sm text-muted">{metric.name}</dt>
              <dd className="text-2xl font-medium tracking-tight tabular-nums sm:text-4xl">{metric.value.toFixed(2)}</dd>
            </div>
            <div className="mt-1 h-1.5 sm:mt-2 overflow-hidden rounded-full bg-line">
              <div className={`h-full rounded-full ${i % 2 ? "bg-orange" : "bg-violet"}`} style={{ width: `${(metric.value / visual.scale) * 100}%` }} />
            </div>
          </div>
        ))}
      </dl>
    </div>
  );
}
