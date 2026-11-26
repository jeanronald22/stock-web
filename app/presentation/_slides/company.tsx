import { Mail, Phone } from "lucide-react"

import { KreskalaLogo } from "@/components/brand/kreskala-logo"
import { cn } from "@/lib/utils"

import { SlideTitle } from "../_components/slide"
import { ASK, CLOSING, FOUNDER, MILESTONES } from "../_content/deck-content"

export function MilestonesSlide() {
  return (
    <>
      <SlideTitle>{MILESTONES.title}</SlideTitle>
      <ol className="mt-16 grid grid-cols-5 gap-8">
        {MILESTONES.steps.map((step, index) => (
          <li key={step.when} className="relative pt-10">
            <span className="absolute top-0 left-0 h-0.5 w-full bg-primary/40" aria-hidden />
            <span className="absolute -top-[7px] left-0 size-4 rounded-full bg-primary ring-4 ring-background" aria-hidden />
            <span className="text-[18px] font-semibold">{step.when}</span>
            <p className={cn("mt-3 text-[18px] text-pretty", index < MILESTONES.steps.length - 1 && "text-muted-foreground")}>
              {step.text}
            </p>
          </li>
        ))}
      </ol>
      <p className="mt-16 text-[19px]">
        <span className="text-muted-foreground">Équipe&nbsp;: </span>
        <span className="font-semibold">{FOUNDER.name}</span>
        <span className="text-muted-foreground">, {FOUNDER.role.toLowerCase()}.</span>
      </p>
    </>
  )
}

export function AskSlide() {
  return (
    <>
      <SlideTitle>{ASK.title}</SlideTitle>
      <dl className="mt-16 grid grid-cols-3 gap-12">
        {ASK.uses.map((use) => (
          <div key={use.title} className="border-t pt-6">
            <dt className="text-[26px] font-semibold tracking-[-0.015em]">{use.title}</dt>
            <dd className="mt-2 text-pretty text-muted-foreground">{use.text}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}

export function ClosingSlide() {
  const { contact } = CLOSING
  return (
    <>
      <KreskalaLogo tone="on-brand" className="h-20 self-start" />
      <p className="mt-16 text-[96px] leading-none font-semibold tracking-[-0.035em]">Merci.</p>
      <p className="mt-6 text-[28px] text-emerald-100/85">{CLOSING.signature}</p>
      <address className="mt-16 not-italic">
        <p className="text-[22px]">
          <span className="font-semibold">{FOUNDER.name}</span>
          <span className="text-emerald-100/70">, {FOUNDER.role.toLowerCase()}</span>
        </p>
        <ul className="mt-4 flex gap-10 text-[22px]">
          <li>
            <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-3 underline-offset-4 hover:underline">
              <Mail className="size-6 text-emerald-300" aria-hidden />
              {contact.email}
            </a>
          </li>
          <li>
            <a href={contact.phone.href} className="inline-flex items-center gap-3 tabular-nums underline-offset-4 hover:underline">
              <Phone className="size-6 text-emerald-300" aria-hidden />
              {contact.phone.label}
            </a>
          </li>
        </ul>
      </address>
    </>
  )
}
