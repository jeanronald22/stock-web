"use client"

import { ArrowRightIcon, ScanSearchIcon } from "lucide-react"
import Link from "next/link"
import { useTranslations } from "next-intl"

import { buttonVariants } from "@/components/ui/button"
import { useStockAccess } from "@/components/workspace/stock-access"
import { StockPermission } from "@/lib/api/stock"
import { useHeldStock } from "@/lib/api/voucher-queries"
import { Routes } from "@/lib/routes"
import { cn } from "@/lib/utils"

/**
 * Retours mis de côté qui attendent une décision (ADR-016), pour qui peut les contrôler : un rappel
 * et le chemin vers l'écran de contrôle. Rien quand tout est décidé.
 */
export function HeldStockBanner({
  className = "mt-6",
}: {
  className?: string
}) {
  const t = useTranslations("vouchers.inspection")
  const { can, covers } = useStockAccess()
  const allowed = can(StockPermission.correctStock)
  const held = useHeldStock([], allowed)
  const items = new Set(
    (held.data ?? [])
      .filter((entry) => covers(entry.warehouse.id))
      .map((entry) => entry.item.id)
  ).size
  if (!allowed || items === 0) return null
  return (
    <div
      role="status"
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-warning/40 bg-warning-muted/50 p-3",
        className
      )}
    >
      <ScanSearchIcon
        className="size-5 text-warning-muted-foreground"
        aria-hidden
      />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{t("banner", { count: items })}</p>
        <p className="text-sm text-muted-foreground">{t("bannerHint")}</p>
      </div>
      <Link
        href={Routes.inspection}
        className={buttonVariants({ variant: "outline", size: "sm" })}
      >
        {t("open")}
        <ArrowRightIcon data-icon="inline-end" />
      </Link>
    </div>
  )
}
