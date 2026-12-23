import { CountUp } from "./count-up"

export type Stat = {
  glyph: string
  to: number
  suffix: string
  decimals: number
  label: string
}

const DELAYS = [0.5, 0.58, 0.66, 0.74]

export function StatsRow({ stats }: { stats: Stat[] }) {
  return (
    <ul className="relative z-[1] grid w-full max-w-[920px] shrink-0 grid-cols-4 gap-x-4 gap-y-5 max-[720px]:grid-cols-2">
      {stats.map((stat, i) => (
        <li
          key={stat.label}
          style={{ ["--d" as string]: `${DELAYS[i] ?? 0.5}s` }}
          className="animate-reveal flex flex-col items-center gap-1.5 text-center motion-reduce:animate-none"
        >
          <span
            aria-hidden
            className="font-display text-paper text-[clamp(22px,3vw,33px)] leading-none"
          >
            {stat.glyph}
          </span>
          <span className="text-haze order-3 text-[clamp(11px,1.2vw,12.5px)]">
            {stat.label}
          </span>
          <span className="text-paper order-2 text-[clamp(18px,2.2vw,26px)] font-medium tracking-[-0.025em]">
            <CountUp
              to={stat.to}
              decimals={stat.decimals}
              suffix={stat.suffix}
              index={i}
            />
          </span>
        </li>
      ))}
    </ul>
  )
}
