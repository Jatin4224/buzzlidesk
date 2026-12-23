import { BookOpenText, UserRound } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * The pitch over the auth video: the headline and an example exchange showing
 * the agent answering from the docs, then handing off. Illustrative only.
 */

const HEADLINE = ["An Agent That", "Knows Its Limits"]

const CHAT = [
  { from: "visitor", text: "Do you ship to Canada?" },
  {
    from: "agent",
    text: "Yes. Orders to Canada arrive in 5 to 7 business days.",
    note: { icon: BookOpenText, label: "From your shipping page" },
  },
  { from: "visitor", text: "Can I get a refund on a custom order?" },
  {
    from: "agent",
    text: "I'm not sure about that one, so I'm bringing in a person.",
    note: { icon: UserRound, label: "Handed to you" },
  },
] as const

export function AuthShowcase() {
  return (
    <div className="relative flex h-full flex-col items-center justify-between gap-8 px-8 py-[clamp(32px,7vh,72px)] text-center">
      <div className="flex flex-col items-center gap-3 [text-shadow:0_2px_24px_rgb(0_0_0/0.45)]">
        <p className="font-display text-paper text-[clamp(30px,3.2vw,52px)] leading-[1.08] font-normal tracking-[-0.02em]">
          {HEADLINE.map((line, i) => (
            <span
              key={line}
              style={{ ["--d" as string]: `${0.1 + i * 0.08}s` }}
              className="animate-headline block whitespace-nowrap motion-reduce:animate-none"
            >
              {line}
            </span>
          ))}
        </p>
        <p
          style={{ ["--d" as string]: "0.24s" }}
          className="animate-reveal text-paper/85 max-w-[360px] text-[15px] leading-[1.55] text-balance motion-reduce:animate-none"
        >
          It answers from your docs, and brings you in when it isn&apos;t sure.
        </p>
      </div>

      <ul className="flex w-full max-w-[400px] flex-col gap-3 text-left text-sm [@media(max-height:640px)]:hidden">
        {CHAT.map((message, i) => (
          <li
            key={message.text}
            style={{ ["--d" as string]: `${0.4 + i * 0.2}s` }}
            className={cn(
              "animate-reveal max-w-[85%] rounded-xl px-4 py-2.5 motion-reduce:animate-none",
              message.from === "visitor"
                ? "bg-paper text-ink self-end rounded-br-sm"
                : "border-trust-edge/50 bg-pill/90 text-paper self-start rounded-bl-sm border backdrop-blur-md",
            )}
          >
            {message.text}
            {"note" in message && (
              <span className="text-trust-ink mt-1.5 flex items-center gap-1.5 text-xs">
                <message.note.icon className="size-3.5" />
                {message.note.label}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
