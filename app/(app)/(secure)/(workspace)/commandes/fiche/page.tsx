import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { PageTransition } from "@/components/motion/page-transition"
import { PurchaseOrdersGate } from "@/components/purchase-orders/feature-gate"
import { PurchaseOrderScreen } from "@/components/purchase-orders/purchase-order-screen"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta")
  return { title: t("purchaseOrder") }
}

export default function Page() {
  return (
    <PageTransition>
      <PurchaseOrdersGate>
        <PurchaseOrderScreen />
      </PurchaseOrdersGate>
    </PageTransition>
  )
}
