"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"

import { EmptyState } from "@/components/catalog/empty-state"
import { SearchScene } from "@/components/illustrations/search-scene"
import { useRecordId } from "@/components/records/use-record-id"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { PageBody } from "@/components/workspace/page-header"
import { usePurchaseOrder } from "@/lib/api/purchase-order-queries"
import { PurchaseOrderStatus } from "@/lib/api/purchase-orders"
import { RecordRoutes, Routes } from "@/lib/routes"

import { PurchaseOrderForm } from "./purchase-order-form"

/** Seul un brouillon se modifie (ADR-017) ; commandé, il se consulte. */
export function PurchaseOrderEditScreen() {
  const t = useTranslations("purchaseOrders")
  const id = useRecordId()
  const order = usePurchaseOrder(id ?? undefined)
  if (order.isPending)
    return (
      <PageBody>
        <Skeleton className="mt-8 h-64 rounded-2xl" />
      </PageBody>
    )
  if (!order.data || order.data.status !== PurchaseOrderStatus.draft)
    return (
      <PageBody>
        <EmptyState
          illustration={<SearchScene />}
          title={t("notEditable.title")}
          description={t("notEditable.description")}
          action={
            <Link
              href={
                order.data
                  ? RecordRoutes.purchaseOrder(order.data.id)
                  : Routes.purchaseOrders
              }
              className={buttonVariants({ variant: "outline" })}
            >
              {order.data?.number ?? t("title")}
            </Link>
          }
        />
      </PageBody>
    )
  return <PurchaseOrderForm order={order.data} />
}
