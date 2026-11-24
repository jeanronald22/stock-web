"use client"

import {
  ArrowDownToLineIcon,
  ArrowRightLeftIcon,
  ArrowUpFromLineIcon,
} from "lucide-react"
import Link from "next/link"
import { useFormatter, useTranslations } from "next-intl"
import { useMemo } from "react"
import { toast } from "sonner"

import { useQuantityLabel } from "@/components/items/describe"
import { WarehouseLocations } from "@/components/locations/warehouse-locations"
import { ItemLink } from "@/components/items/item-link"
import { ItemThumb } from "@/components/items/item-thumb"
import { RecordActions } from "@/components/records/record-actions"
import {
  RecordSummary,
  RecordSummaryFigure,
  RecordSummaryIcon,
} from "@/components/records/record-summary"
import { RecordFacts } from "@/components/records/record-facts"
import {
  RecordNotFound,
  RecordOffline,
  RecordSkeleton,
  RecordState,
  recordState,
} from "@/components/records/record-states"
import { useRecordId } from "@/components/records/use-record-id"
import { VoucherHistory } from "@/components/records/voucher-history"
import { StockStateBadge } from "@/components/stock/stock-state-badge"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { PageBody, PageHeader } from "@/components/workspace/page-header"
import { useStockAccess } from "@/components/workspace/stock-access"
import {
  CatalogStatus,
  StockPermission,
  StockState,
  type Warehouse,
} from "@/lib/api/stock"
import { useWarehouse, useWarehouseStatus } from "@/lib/api/stock-queries"
import { useErrorMessage } from "@/lib/api/use-error-message"
import { useStockPage, useStockValue } from "@/lib/api/voucher-queries"
import { useMoney } from "@/lib/money/use-money"
import type { StockRow } from "@/lib/api/vouchers"
import {
  EntryQueryParams,
  ListQueryParams,
  RecordRoutes,
  Routes,
  StockAlertParam,
} from "@/lib/routes"
import { cn } from "@/lib/utils"

import { warehouseKindIcons } from "./warehouse-kind"

/** Articles à commander montrés sur la fiche ; le stock filtré montre le reste. */
const TO_ORDER_PREVIEW = 5
const ALERT_STATES = [StockState.low, StockState.out]

export function WarehouseDetailScreen() {
  const t = useTranslations("warehouses")
  const id = useRecordId()
  const warehouse = useWarehouse(id)
  const list = { listLabel: t("title"), listHref: Routes.warehouses }

  const state = recordState(id, warehouse)
  if (state === RecordState.offline) return <RecordOffline {...list} />
  if (state === RecordState.loading) return <RecordSkeleton />
  if (!warehouse.data) return <RecordNotFound title={t("notFound")} {...list} />
  return <WarehouseDetails warehouse={warehouse.data} />
}

/**
 * Fiche d'un dépôt, en consultation : ce qu'il propose, ce qui manque, ce qui a bougé. La
 * modification est un écran à part (« Modifier »).
 */
function WarehouseDetails({ warehouse }: { warehouse: Warehouse }) {
  const t = useTranslations()
  const archived = warehouse.status === CatalogStatus.archived
  const toOrderSearch = useMemo(
    () => ({ warehouseIds: [warehouse.id], stockStates: ALERT_STATES }),
    [warehouse.id]
  )
  const toOrder = useStockPage(toOrderSearch, 0, TO_ORDER_PREVIEW)
  const historySearch = useMemo(
    () => ({ warehouseIds: [warehouse.id] }),
    [warehouse.id]
  )

  return (
    <PageBody>
      <PageHeader
        title={warehouse.name}
        breadcrumbs={[
          { label: t("warehouses.title"), href: Routes.warehouses },
          { label: warehouse.name },
        ]}
        description={[
          t(`warehouses.kinds.${warehouse.kind}.label`),
          warehouse.city,
        ]
          .filter(Boolean)
          .join(" · ")}
        badges={
          archived && (
            <Badge variant="secondary">{t("warehouses.restore.badge")}</Badge>
          )
        }
        actions={<WarehouseActions warehouse={warehouse} archived={archived} />}
      />

      <WarehouseSummary warehouse={warehouse} toOrder={toOrder.data?.total} />

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="min-w-0 space-y-8">
          <ToOrder
            warehouse={warehouse}
            rows={toOrder.data?.items}
            total={toOrder.data?.total ?? 0}
          />
          <WarehouseLocations warehouse={warehouse} />
          <VoucherHistory
            title={t("warehouses.detail.history")}
            search={historySearch}
            empty={t("warehouses.detail.noHistory")}
            allHref={`${Routes.vouchers}?${ListQueryParams.warehouse}=${warehouse.id}`}
            hideWarehouse
            detail={(voucher) => voucher.counterparty}
          />
        </div>
        <RecordFacts
          title={t("warehouses.detail.facts")}
          facts={[
            {
              label: t("warehouses.detail.kind"),
              value: t(`warehouses.kinds.${warehouse.kind}.label`),
            },
            warehouse.city && {
              label: t("warehouses.detail.city"),
              value: warehouse.city,
            },
            warehouse.address && {
              label: t("warehouses.detail.address"),
              value: warehouse.address,
            },
          ]}
        />
      </div>
    </PageBody>
  )
}

/**
 * Le chiffre du dépôt, en grand : les articles qu'il propose ; à côté, ce qui est à commander, la
 * seule chose qui demande d'agir.
 */
function WarehouseSummary({
  warehouse,
  toOrder,
}: {
  warehouse: Warehouse
  toOrder: number | undefined
}) {
  const t = useTranslations("warehouses.detail")
  const format = useFormatter()
  const Icon = warehouseKindIcons[warehouse.kind]
  // Valeur du stock du dépôt, pour qui voit les coûts (ADR-015).
  const seesCosts = useStockAccess().can(StockPermission.viewCosts)
  const value = useStockValue([warehouse.id], seesCosts)
  const { money } = useMoney()
  return (
    <RecordSummary
      label={t("offered")}
      visual={<RecordSummaryIcon icon={Icon} />}
      aside={
        toOrder === undefined ? (
          <Skeleton className="h-10 w-40" />
        ) : toOrder > 0 ? (
          <Link
            href={`${Routes.stock}?${ListQueryParams.warehouse}=${warehouse.id}&${ListQueryParams.stockAlert}=${StockAlertParam.any}`}
            className="inline-flex h-9 items-center rounded-lg border border-warning/40 bg-warning-muted/60 px-3.5 text-sm font-medium text-warning-muted-foreground transition-colors hover:bg-warning-muted"
          >
            {t("toOrderCount", { count: toOrder })}
          </Link>
        ) : (
          <p className="text-sm text-muted-foreground">{t("nothingToOrder")}</p>
        )
      }
    >
      <RecordSummaryFigure
        value={format.number(warehouse.itemCount)}
        unit={t("items", { count: warehouse.itemCount })}
      />
      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        {warehouse.itemCount > 0 && (
          <Link
            href={`${Routes.items}?${ListQueryParams.warehouse}=${warehouse.id}`}
            className="font-medium text-primary hover:underline"
          >
            {t("seeItems")}
          </Link>
        )}
        {value.data && (
          <span className="text-muted-foreground">
            {t("stockValue", { amount: money(value.data.value) })}
          </span>
        )}
      </p>
    </RecordSummary>
  )
}

/** Ce qui manque dans ce dépôt : au seuil ou en rupture, rupture d'abord. */
function ToOrder({
  warehouse,
  rows,
  total,
}: {
  warehouse: Warehouse
  rows: StockRow[] | undefined
  total: number
}) {
  const t = useTranslations("warehouses.detail")
  const quantityLabel = useQuantityLabel()
  if (!rows || rows.length === 0) return null
  return (
    <section aria-label={t("toOrder")}>
      <h2 className="mb-3 text-base font-semibold tracking-[-0.01em]">
        {t("toOrder")}
      </h2>
      <ul className="divide-y rounded-2xl border">
        {rows.map((row) => {
          const alert = row.alerts.find(
            (candidate) => candidate.warehouse.id === warehouse.id
          )
          return (
            <li key={row.item.id}>
              <ItemLink
                itemId={row.item.id}
                className="flex items-center gap-3 p-3 transition-colors hover:bg-muted/40"
              >
                <ItemThumb imageUrl={row.item.imageUrl} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">
                    {row.item.name}
                  </span>
                  {alert && (
                    <span className="block text-[0.8125rem] text-muted-foreground">
                      {t("threshold", {
                        quantity: quantityLabel(
                          row.item.baseUnit,
                          alert.minQuantity
                        ),
                      })}
                    </span>
                  )}
                </span>
                {/* La quantité et son état empilés : le nom garde sa place sur téléphone. */}
                <span className="flex shrink-0 flex-col items-end gap-1">
                  <span
                    className={cn(
                      "num text-sm font-semibold",
                      row.state === StockState.out && "text-destructive"
                    )}
                  >
                    {quantityLabel(row.item.baseUnit, row.quantity)}
                  </span>
                  <StockStateBadge state={row.state} />
                </span>
              </ItemLink>
            </li>
          )
        })}
      </ul>
      {total > rows.length && (
        <Link
          href={`${Routes.stock}?${ListQueryParams.warehouse}=${warehouse.id}&${ListQueryParams.stockAlert}=${StockAlertParam.any}`}
          className={cn(buttonVariants({ variant: "outline" }), "mt-3")}
        >
          {t("allToOrder", { count: total })}
        </Link>
      )}
    </section>
  )
}

/** Modifier (gérant), commencer un bon depuis ce dépôt, archiver ou restaurer. */
function WarehouseActions({
  warehouse,
  archived,
}: {
  warehouse: Warehouse
  archived: boolean
}) {
  const t = useTranslations()
  const errorMessage = useErrorMessage()
  const status = useWarehouseStatus()
  const { can, covers } = useStockAccess()
  const manages = can(StockPermission.manageWarehouses)
  const records =
    can(StockPermission.recordMovements) && covers(warehouse.id) && !archived
  const here = (route: string) =>
    `${route}?${EntryQueryParams.warehouse}=${warehouse.id}`
  const changeStatus = (target: CatalogStatus) =>
    status.mutate(
      { id: warehouse.id, status: target },
      {
        onSuccess: () =>
          toast.success(
            target === CatalogStatus.archived
              ? t("warehouses.archive.done")
              : t("warehouses.restore.done")
          ),
        onError: (error) => toast.error(errorMessage(error)),
      }
    )
  return (
    <RecordActions
      primary={
        records
          ? {
              icon: ArrowDownToLineIcon,
              label: t("warehouses.detail.receive"),
              href: here(Routes.newReceipt),
            }
          : undefined
      }
      editHref={manages ? RecordRoutes.warehouseEdit(warehouse.id) : undefined}
      actions={
        records
          ? [
              {
                icon: ArrowUpFromLineIcon,
                label: t("warehouses.detail.issue"),
                href: here(Routes.newIssue),
              },
              {
                icon: ArrowRightLeftIcon,
                label: t("warehouses.detail.transfer"),
                href: here(Routes.newTransfer),
              },
            ]
          : []
      }
      archive={
        manages
          ? {
              archived,
              labels: {
                action: t("warehouses.archive.action"),
                title: t("warehouses.archive.title"),
                description: t("warehouses.archive.description"),
                restore: t("warehouses.restore.action"),
              },
              onArchive: () => changeStatus(CatalogStatus.archived),
              onRestore: () => changeStatus(CatalogStatus.active),
            }
          : undefined
      }
    />
  )
}
