"use client"

import { useTranslations } from "next-intl"

import { EmptyState } from "@/components/catalog/empty-state"
import { TruckScene } from "@/components/illustrations/truck-scene"
import { PageBody } from "@/components/workspace/page-header"
import { Feature, useFeature } from "@/lib/features/use-feature"

/** Les bons de commande s'ouvrent entreprise par entreprise (PURCHASE_ORDERS) : ailleurs, on le dit. */
export function PurchaseOrdersGate({
  children,
}: {
  children: React.ReactNode
}) {
  const t = useTranslations("purchaseOrders.unavailable")
  if (useFeature(Feature.purchaseOrders)) return children
  return (
    <PageBody>
      <EmptyState
        illustration={<TruckScene />}
        title={t("title")}
        description={t("description")}
      />
    </PageBody>
  )
}
