import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { PageTransition } from "@/components/motion/page-transition"
import { PurchaseOrdersGate } from "@/components/purchase-orders/feature-gate"
import { PurchaseOrdersScreen } from "@/components/purchase-orders/purchase-orders-screen"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta")
  return { title: t("purchaseOrders") }
}

export default function Page() {
  return (
    <PageTransition>
      <PurchaseOrdersGate>
        <PurchaseOrdersScreen />
      </PurchaseOrdersGate>
    </PageTransition>
  )
}
