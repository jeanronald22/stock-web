import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { PageTransition } from "@/components/motion/page-transition"
import { PurchaseOrdersGate } from "@/components/purchase-orders/feature-gate"
import { PurchaseOrderForm } from "@/components/purchase-orders/purchase-order-form"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta")
  return { title: t("newPurchaseOrder") }
}

export default function Page() {
  return (
    <PageTransition>
      <PurchaseOrdersGate>
        <PurchaseOrderForm />
      </PurchaseOrdersGate>
    </PageTransition>
  )
}
