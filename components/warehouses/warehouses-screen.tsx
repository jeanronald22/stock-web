"use client"

import { ChevronRightIcon, PlusIcon } from "lucide-react"
import Link from "next/link"
import { useTranslations } from "next-intl"

import { EmptyState } from "@/components/catalog/empty-state"
import { StatusTabs } from "@/components/catalog/status-tabs"
import { DepotScene } from "@/components/illustrations/depot-scene"
import { usePageTour } from "@/components/tour/tour-provider"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { PageBody, PageHeader } from "@/components/workspace/page-header"
import { CatalogStatus, type Warehouse, StockPermission } from "@/lib/api/stock"
import { useWarehouses } from "@/lib/api/stock-queries"
import { useListParams } from "@/lib/list/use-list-params"
import { RecordRoutes, Routes } from "@/lib/routes"
import { tourAnchor, TourAnchors } from "@/lib/tour/tours"
import { useStockAccess } from "@/components/workspace/stock-access"

import { warehouseKindIcons } from "./warehouse-kind"

const SKELETON_CARDS = 3

export function WarehousesScreen() {
  const t = useTranslations("warehouses")
  const list = useListParams()
  const { status } = list.params
  // Relue à l'ouverture : un écran vide « Déclarez votre premier dépôt » ne doit jamais mentir.
  const warehouses = useWarehouses(status, { fresh: true })
  // Moins de cent dépôts par entreprise : la liste des archivés se charge entière, sans pagination.
  const archivedWarehouses = useWarehouses(CatalogStatus.archived)
  const activeWarehouses = useWarehouses(CatalogStatus.active)
  const archived = status === CatalogStatus.archived
  // Sans dépôt, l'action est portée par l'écran vide : pas de second bouton dans l'en-tête.
  const empty =
    warehouses.isSuccess && warehouses.data.length === 0 && !archived
  usePageTour("warehouses", { ready: warehouses.isSuccess })

  const allowed = useStockAccess().can(StockPermission.manageWarehouses)
  const newButton = allowed && (
    <Link
      href={Routes.newWarehouse}
      className={buttonVariants({ size: "lg" })}
      {...tourAnchor(TourAnchors.newWarehouse)}
    >
      <PlusIcon />
      {t("new")}
    </Link>
  )

  return (
    <PageBody>
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={empty || !newButton ? undefined : newButton}
      />

      {/* Onglets dès qu'il y a de quoi trier, comme sur la liste des articles : sinon, l'écran vide suffit. */}
      {(!empty || !!archivedWarehouses.data?.length) && (
        <StatusTabs
          label={t("tabs.label")}
          value={status}
          onChange={list.setStatus}
          tabs={[
            {
              value: CatalogStatus.active,
              label: t("tabs.active"),
              count: archived
                ? activeWarehouses.data?.length
                : warehouses.data?.length,
            },
            {
              value: CatalogStatus.archived,
              label: t("tabs.archived"),
              count: archivedWarehouses.data?.length,
            },
          ]}
        />
      )}

      <div className="mt-4">
        {warehouses.isPending ? (
          <div className="grid gap-3 md:grid-cols-2">
            {Array.from({ length: SKELETON_CARDS }, (_, index) => (
              <Skeleton key={index} className="h-[4.5rem] rounded-xl" />
            ))}
          </div>
        ) : warehouses.data?.length ? (
          <ul className="grid gap-3 md:grid-cols-2">
            {warehouses.data.map((warehouse, index) => (
              <WarehouseCard
                key={warehouse.id}
                warehouse={warehouse}
                index={index}
              />
            ))}
          </ul>
        ) : archived ? (
          <p className="py-10 text-center text-muted-foreground">
            {t("archivedEmpty")}
          </p>
        ) : (
          <EmptyState
            illustration={<DepotScene />}
            title={t("empty.title")}
            description={t("empty.description")}
            action={newButton || undefined}
          />
        )}
      </div>
    </PageBody>
  )
}

/**
 * Un dépôt en une ligne : de quoi le reconnaître (type, ville), ce qu'il contient, et la flèche qui
 * dit que la carte s'ouvre. Icône neutre : le vert reste pour agir.
 */
function WarehouseCard({
  warehouse,
  index,
}: {
  warehouse: Warehouse
  index: number
}) {
  const t = useTranslations("warehouses")
  const Icon = warehouseKindIcons[warehouse.kind]
  const archived = warehouse.status === CatalogStatus.archived
  return (
    <li
      className="animate-rise-in"
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
    >
      <Link
        href={RecordRoutes.warehouse(warehouse.id)}
        className="group flex h-full items-center gap-3 rounded-xl border bg-card p-3.5 shadow-xs transition-colors hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none"
      >
        <span
          className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"
          aria-hidden
        >
          <Icon className="size-[1.125rem]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate font-medium">{warehouse.name}</span>
            {archived && (
              <Badge variant="secondary">{t("restore.badge")}</Badge>
            )}
          </span>
          <span className="mt-0.5 block truncate text-[0.8125rem] text-muted-foreground">
            {[t(`kinds.${warehouse.kind}.label`), warehouse.city]
              .filter(Boolean)
              .join(" · ")}
          </span>
        </span>
        <span className="shrink-0 text-right text-[0.8125rem] text-muted-foreground tabular-nums">
          {t("itemCount", { count: warehouse.itemCount })}
        </span>
        <ChevronRightIcon
          className="size-4 shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5"
          aria-hidden
        />
      </Link>
    </li>
  )
}
