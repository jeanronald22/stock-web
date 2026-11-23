"use client"

import { useTranslations } from "next-intl"

import { Skeleton } from "@/components/ui/skeleton"
import { useStockAccess } from "@/components/workspace/stock-access"
import { StockPermission } from "@/lib/api/stock"
import { useStockValue } from "@/lib/api/voucher-queries"
import { useMoney } from "@/lib/money/use-money"

/**
 * Valeur du stock au coût moyen d'achat (ADR-015), dans les dépôts filtrés : le chiffre que le
 * gérant veut voir d'abord. Rien pour qui ne voit pas les coûts.
 */
export function StockValueCard({ warehouseIds }: { warehouseIds: string[] }) {
  const t = useTranslations("analysis.stockValue")
  const seesCosts = useStockAccess().can(StockPermission.viewCosts)
  const value = useStockValue(warehouseIds, seesCosts)
  const { money } = useMoney()
  if (!seesCosts || value.isError) return null
  return (
    <section
      aria-label={t("title")}
      className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 rounded-2xl border px-5 py-4"
    >
      <div>
        <p className="label-caps">{t("title")}</p>
        {value.data ? (
          <p className="mt-1.5 num text-2xl font-semibold">
            {money(value.data.value)}
          </p>
        ) : (
          <Skeleton className="mt-1.5 h-8 w-40" />
        )}
        <p className="mt-0.5 text-sm text-muted-foreground">{t("hint")}</p>
      </div>
      {!!value.data?.unvaluedItems && (
        <p className="max-w-sm text-sm text-warning-muted-foreground">
          {t("unvalued", { count: value.data.unvaluedItems })}
        </p>
      )}
    </section>
  )
}
