import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { PageTransition } from "@/components/motion/page-transition"
import { InspectionScreen } from "@/components/vouchers/inspection-screen"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta")
  return { title: t("inspection") }
}

export default function InspectionPage() {
  return (
    <PageTransition>
      <InspectionScreen />
    </PageTransition>
  )
}
