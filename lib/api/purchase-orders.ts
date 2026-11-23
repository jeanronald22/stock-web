import type { ApiClient } from "./http"
import type { Item, Page } from "./stock"
import type { VoucherRef, WarehouseRef } from "./vouchers"

/** Routes des bons de commande (stock-api, StockApi ; ADR-017). */
export const PurchaseOrderPaths = {
  orders: "/v1/purchase-orders",
  order: (id: string) => `/v1/purchase-orders/${id}`,
  place: (id: string) => `/v1/purchase-orders/${id}/order`,
  cancel: (id: string) => `/v1/purchase-orders/${id}/cancel`,
  close: (id: string) => `/v1/purchase-orders/${id}/close`,
  suggestions: "/v1/purchase-orders/suggestions",
} as const

/** Cycle de vie (stock-api, PurchaseOrderStatus) : une commande en partie reçue se solde. */
export const purchaseOrderStatuses = [
  "DRAFT",
  "ORDERED",
  "PARTIALLY_RECEIVED",
  "RECEIVED",
  "CLOSED",
  "CANCELLED",
] as const
export type PurchaseOrderStatus = (typeof purchaseOrderStatuses)[number]
export const PurchaseOrderStatus = {
  draft: "DRAFT",
  ordered: "ORDERED",
  partiallyReceived: "PARTIALLY_RECEIVED",
  received: "RECEIVED",
  closed: "CLOSED",
  cancelled: "CANCELLED",
} as const satisfies Record<string, PurchaseOrderStatus>

/** Une réception peut s'y rattacher. */
export const receivableStatuses: ReadonlySet<PurchaseOrderStatus> = new Set([
  PurchaseOrderStatus.ordered,
  PurchaseOrderStatus.partiallyReceived,
])

export type SupplierRef = { id: string; name: string }

/** Quantités en unité de base ; prix pour qui voit les coûts (ADR-015). */
export type PurchaseOrderLine = {
  position: number
  item: Item
  quantity: number
  enteredQuantity: number
  packagingName: string | null
  unitCost: number | null
  received: number
  remaining: number
}

export type PurchaseOrder = {
  id: string
  number: string
  status: PurchaseOrderStatus
  supplier: SupplierRef
  warehouse: WarehouseRef
  /** AAAA-MM-JJ. */
  expectedOn: string | null
  note: string | null
  lines: PurchaseOrderLine[]
  total: number | null
  overReceived: boolean
  receipts: VoucherRef[]
  createdByName: string
  createdAt: string
  orderedAt: string | null
  endedAt: string | null
  version: number
}

export type PurchaseOrderSummary = Pick<
  PurchaseOrder,
  | "id"
  | "number"
  | "status"
  | "supplier"
  | "warehouse"
  | "expectedOn"
  | "total"
  | "createdAt"
> & { lineCount: number }

/** Quantité et prix dans l'unité choisie (un carton si packagingName). */
export type PurchaseOrderLineInput = {
  itemId: string
  quantity: number
  packagingName?: string
  unitCost?: number
}

export type PurchaseOrderInput = {
  supplierId: string
  warehouseId: string
  expectedOn?: string
  note?: string
  lines: PurchaseOrderLineInput[]
}

export type PurchaseOrderSearch = { statuses?: PurchaseOrderStatus[] }

/**
 * Article à recommander dans un dépôt : quantités en unité de base ; [enteredQuantity] dans le
 * conditionnement d'achat [packagingName] (null : unité de base). [lastPurchaseCost] : dernier prix
 * d'une unité de base, pour qui voit les coûts.
 */
export type PurchaseSuggestion = {
  item: Item
  stock: number
  minQuantity: number
  maxQuantity: number | null
  onOrder: number
  quantity: number
  enteredQuantity: number
  packagingName: string | null
  lastPurchaseCost: number | null
}

export const purchaseOrderApi = (send: ApiClient) => {
  const scoped = { organizationScoped: true } as const
  return {
    orders: (search: PurchaseOrderSearch, page: number, size: number) => {
      const query = new URLSearchParams({
        page: String(page),
        size: String(size),
      })
      search.statuses?.forEach((status) => query.append("status", status))
      return send<Page<PurchaseOrderSummary>>({
        ...scoped,
        method: "GET",
        path: `${PurchaseOrderPaths.orders}?${query}`,
      })
    },
    order: (id: string) =>
      send<PurchaseOrder>({
        ...scoped,
        method: "GET",
        path: PurchaseOrderPaths.order(id),
      }),
    create: (id: string, input: PurchaseOrderInput) =>
      send<PurchaseOrder>({
        ...scoped,
        method: "POST",
        path: PurchaseOrderPaths.orders,
        body: { id, ...input },
      }),
    update: (id: string, version: number, input: PurchaseOrderInput) =>
      send<PurchaseOrder>({
        ...scoped,
        method: "PUT",
        path: PurchaseOrderPaths.order(id),
        body: { version, ...input },
      }),
    place: (id: string) =>
      send<PurchaseOrder>({
        ...scoped,
        method: "POST",
        path: PurchaseOrderPaths.place(id),
      }),
    cancel: (id: string) =>
      send<PurchaseOrder>({
        ...scoped,
        method: "POST",
        path: PurchaseOrderPaths.cancel(id),
      }),
    close: (id: string) =>
      send<PurchaseOrder>({
        ...scoped,
        method: "POST",
        path: PurchaseOrderPaths.close(id),
      }),
    suggestions: (warehouseId: string, supplierId?: string) => {
      const query = new URLSearchParams({ warehouseId })
      if (supplierId) query.set("supplierId", supplierId)
      return send<PurchaseSuggestion[]>({
        ...scoped,
        method: "GET",
        path: `${PurchaseOrderPaths.suggestions}?${query}`,
      })
    },
  }
}
