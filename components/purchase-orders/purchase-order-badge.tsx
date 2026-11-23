"use client"

import { useTranslations } from "next-intl"

import { Badge } from "@/components/ui/badge"
import {
  PurchaseOrderStatus,
  type PurchaseOrderStatus as Status,
} from "@/lib/api/purchase-orders"

const TONES: Record<
  Status,
  "success" | "secondary" | "info" | "danger" | "warning"
> = {
  [PurchaseOrderStatus.draft]: "secondary",
  [PurchaseOrderStatus.ordered]: "info",
  [PurchaseOrderStatus.partiallyReceived]: "warning",
  [PurchaseOrderStatus.received]: "success",
  [PurchaseOrderStatus.closed]: "secondary",
  [PurchaseOrderStatus.cancelled]: "danger",
}

export function PurchaseOrderBadge({ status }: { status: Status }) {
  const t = useTranslations("purchaseOrders.statuses")
  return <Badge variant={TONES[status]}>{t(status)}</Badge>
}
