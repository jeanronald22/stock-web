import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { PageTransition } from "@/components/motion/page-transition"
import { PurchaseOrdersGate } from "@/components/purchase-orders/feature-gate"
import { PurchaseOrderEditScreen } from "@/components/purchase-orders/purchase-order-edit-screen"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta")
  return { title: t("editPurchaseOrder") }
}

export default function Page() {
  return (
    <PageTransition>
      <PurchaseOrdersGate>
        <PurchaseOrderEditScreen />
      </PurchaseOrdersGate>
    </PageTransition>
  )
}
