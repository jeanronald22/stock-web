"use client"

import { PlusIcon } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useFormatter, useTranslations } from "next-intl"
import { useState } from "react"

import { EmptyState } from "@/components/catalog/empty-state"
import { TruckScene } from "@/components/illustrations/truck-scene"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { PageBody, PageHeader } from "@/components/workspace/page-header"
import { useStockAccess } from "@/components/workspace/stock-access"
import { usePurchaseOrdersPage } from "@/lib/api/purchase-order-queries"
import {
  PurchaseOrderStatus,
  type PurchaseOrderStatus as Status,
} from "@/lib/api/purchase-orders"
import { StockPermission } from "@/lib/api/stock"
import { useMoney } from "@/lib/money/use-money"
import { RecordRoutes, Routes } from "@/lib/routes"
import { cn } from "@/lib/utils"

import { PurchaseOrderBadge } from "./purchase-order-badge"

/** Onglets de la liste : ce qui attend une livraison d'abord. */
const TABS = {
  toReceive: [
    PurchaseOrderStatus.ordered,
    PurchaseOrderStatus.partiallyReceived,
  ],
  drafts: [PurchaseOrderStatus.draft],
  done: [
    PurchaseOrderStatus.received,
    PurchaseOrderStatus.closed,
    PurchaseOrderStatus.cancelled,
  ],
  all: [],
} as const satisfies Record<string, readonly Status[]>
type Tab = keyof typeof TABS

const PAGE_SIZE = 50

export function PurchaseOrdersScreen() {
  const t = useTranslations("purchaseOrders")
  const format = useFormatter()
  const router = useRouter()
  const { money } = useMoney()
  const { can } = useStockAccess()
  const [tab, setTab] = useState<Tab>("toReceive")
  const orders = usePurchaseOrdersPage(
    { statuses: [...TABS[tab]] },
    0,
    PAGE_SIZE
  )
  const showTotals = orders.data?.items.some((order) => order.total !== null)
  const newButton = can(StockPermission.managePurchases) && (
    <Link href={Routes.newPurchaseOrder} className={buttonVariants()}>
      <PlusIcon />
      {t("new")}
    </Link>
  )

  return (
    <PageBody>
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={newButton}
      />
      <div role="tablist" className="mt-6 flex flex-wrap gap-2">
        {(Object.keys(TABS) as Tab[]).map((key) => (
          <button
            key={key}
            role="tab"
            type="button"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={cn(
              "h-9 rounded-full border px-3.5 text-sm font-medium transition-colors",
              tab === key
                ? "border-primary/40 bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {t(`tabs.${key}`)}
          </button>
        ))}
      </div>
      {!orders.data ? (
        <Skeleton className="mt-4 h-64 rounded-2xl" />
      ) : orders.data.items.length === 0 ? (
        <EmptyState
          className="mt-4"
          illustration={<TruckScene />}
          title={t(`empty.${tab}.title`)}
          description={t(`empty.${tab}.description`)}
          action={newButton || undefined}
        />
      ) : (
        <div className="mt-4 overflow-hidden rounded-2xl border">
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-4">{t("columns.number")}</TableHead>
                <TableHead>{t("columns.supplier")}</TableHead>
                <TableHead className="hidden md:table-cell">
                  {t("columns.warehouse")}
                </TableHead>
                <TableHead className="hidden sm:table-cell">
                  {t("columns.expectedOn")}
                </TableHead>
                {showTotals && (
                  <TableHead className="hidden text-right lg:table-cell">
                    {t("columns.total")}
                  </TableHead>
                )}
                <TableHead className="hidden pr-4 text-right sm:table-cell">
                  {t("columns.status")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.data.items.map((order) => (
                <TableRow
                  key={order.id}
                  className="cursor-pointer"
                  onClick={() =>
                    router.push(RecordRoutes.purchaseOrder(order.id))
                  }
                >
                  <TableCell className="py-3 pl-4">
                    <Link
                      href={RecordRoutes.purchaseOrder(order.id)}
                      className="num font-semibold hover:underline"
                      onClick={(event) => event.stopPropagation()}
                    >
                      {order.number}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {t("lineCount", { count: order.lineCount })}
                    </p>
                  </TableCell>
                  <TableCell className="pr-4 font-medium sm:pr-2">
                    {order.supplier.name}
                    {/* Téléphone : l'état sous le fournisseur, sans colonne à lui. */}
                    <span className="mt-1 block sm:hidden">
                      <PurchaseOrderBadge status={order.status} />
                    </span>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {order.warehouse.name}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {order.expectedOn ? (
                      format.dateTime(
                        new Date(`${order.expectedOn}T12:00:00`),
                        {
                          dateStyle: "medium",
                        }
                      )
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  {showTotals && (
                    <TableCell className="hidden text-right num lg:table-cell">
                      {order.total !== null ? money(order.total) : "—"}
                    </TableCell>
                  )}
                  <TableCell className="hidden pr-4 text-right sm:table-cell">
                    <PurchaseOrderBadge status={order.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </PageBody>
  )
}
