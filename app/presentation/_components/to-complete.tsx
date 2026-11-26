import { PencilLine } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * Repère d'une information que l'équipe doit fournir. Volontairement voyant : rien ne doit partir
 * chez un investisseur avec un de ces repères.
 */
export function ToComplete({ children, className }: { children: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border border-dashed border-warning/60 bg-warning-muted px-2 py-0.5 text-sm font-medium text-warning-muted-foreground",
        className
      )}
    >
      <PencilLine className="size-3.5 shrink-0" aria-hidden />
      <span>À compléter&nbsp;: {children}</span>
    </span>
  )
}
