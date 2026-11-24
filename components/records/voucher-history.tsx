"use client"

import Link from "next/link"
import { useFormatter, useTranslations } from "next-intl"

import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  DiscrepancyBadge,
  VoucherTypeBadge,
} from "@/components/vouchers/voucher-badges"
import { useVouchersPage } from "@/lib/api/voucher-queries"
import type { VoucherSearch, VoucherSummary } from "@/lib/api/vouchers"
import { RecordRoutes } from "@/lib/routes"
import { cn } from "@/lib/utils"

/** Derniers bons montrés sur une fiche ; la liste des bons montre le reste. */
const LATEST = 8

/**
 * Derniers bons d'une fiche (article, dépôt, fournisseur, client) : numéro, type, date, lieu ;
 * [detail] ajoute ce qui compte pour cette fiche (le mouvement d'un article, le tiers d'un dépôt).
 */
export function VoucherHistory({
  title,
  search,
  allHref,
  empty,
  detail,
  hideWarehouse = false,
  hrefOf = (voucher) => RecordRoutes.voucher(voucher.id),
}: {
  title: string
  /** Mémorisée par l'appelant (clé de cache). */
  search: VoucherSearch
  allHref: string
  empty: string
  detail?: (voucher: VoucherSummary) => React.ReactNode
  /** Fiche d'un dépôt : son nom n'est pas répété sur chaque bon (un transfert garde son trajet). */
  hideWarehouse?: boolean
  /** Où mène chaque bon : sa fiche, ou un geste qui en part (retour depuis ce bon). */
  hrefOf?: (voucher: VoucherSummary) => string
}) {
  const t = useTranslations("records")
  const format = useFormatter()
  const vouchers = useVouchersPage(search, 0, LATEST)
  const rows = vouchers.data?.items ?? []
  const total = vouchers.data?.total ?? 0

  return (
    <section aria-label={title}>
      <h2 className="mb-3 text-base font-semibold tracking-[-0.01em]">
        {title}
      </h2>
      {vouchers.isPending ? (
        <Skeleton className="h-40 rounded-2xl" />
      ) : rows.length === 0 ? (
        <p className="rounded-xl border border-dashed p-5 text-sm text-muted-foreground">
          {empty}
        </p>
      ) : (
        <>
          <ul className="divide-y rounded-2xl border">
            {rows.map((voucher) => (
              <li key={voucher.id}>
                {/* Deux lignes : le bon et son type, puis quand et où ; à droite, ce qui compte ici. */}
                <Link
                  href={hrefOf(voucher)}
                  className="flex items-center gap-3 p-3 transition-colors hover:bg-muted/40"
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="num text-sm font-semibold">
                        {voucher.number}
                      </span>
                      <VoucherTypeBadge type={voucher.type} />
                      {voucher.hasDiscrepancy && <DiscrepancyBadge />}
                    </span>
                    <span className="mt-0.5 block truncate text-[0.8125rem] text-muted-foreground">
                      {[
                        format.dateTime(new Date(voucher.occurredAt), {
                          dateStyle: "medium",
                        }),
                        voucher.destination
                          ? `${voucher.warehouse.name} → ${voucher.destination.name}`
                          : hideWarehouse
                            ? null
                            : voucher.warehouse.name,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </span>
                  {detail && (
                    <span className="max-w-[45%] shrink-0 truncate text-right text-sm">
                      {detail(voucher)}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
          {total > rows.length && (
            <Link
              href={allHref}
              className={cn(buttonVariants({ variant: "outline" }), "mt-3")}
            >
              {t("allVouchers", { count: total })}
            </Link>
          )}
        </>
      )}
    </section>
  )
}
