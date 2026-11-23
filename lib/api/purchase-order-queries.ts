"use client"

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { useActiveOrganization } from "@/lib/organization/active-organization"

import { useApi } from "./api-provider"
import type { PurchaseOrderInput, PurchaseOrderSearch } from "./purchase-orders"
import { invalidateStock, stockKeys } from "./stock-queries"

export const purchaseOrderKeys = {
  orders: (
    organizationId: string | null,
    search: PurchaseOrderSearch,
    page: number,
    size: number
  ) =>
    [
      ...stockKeys.all(organizationId),
      "purchase-orders",
      search,
      page,
      size,
    ] as const,
  order: (organizationId: string | null, id: string) =>
    [...stockKeys.all(organizationId), "purchase-order", id] as const,
  suggestions: (
    organizationId: string | null,
    warehouseId: string,
    supplierId: string | undefined
  ) =>
    [
      ...stockKeys.all(organizationId),
      "purchase-suggestions",
      warehouseId,
      supplierId,
    ] as const,
}

function useOrganizationId() {
  return useActiveOrganization().activeOrganizationId
}

export function usePurchaseOrdersPage(
  search: PurchaseOrderSearch,
  page: number,
  size: number
) {
  const { purchaseOrders } = useApi()
  const organizationId = useOrganizationId()
  return useQuery({
    queryKey: purchaseOrderKeys.orders(organizationId, search, page, size),
    queryFn: () => purchaseOrders.orders(search, page, size),
    placeholderData: keepPreviousData,
    enabled: !!organizationId,
  })
}

export function usePurchaseOrder(id: string | undefined) {
  const { purchaseOrders } = useApi()
  const organizationId = useOrganizationId()
  return useQuery({
    queryKey: purchaseOrderKeys.order(organizationId, id ?? ""),
    queryFn: () => purchaseOrders.order(id!),
    enabled: !!organizationId && !!id,
  })
}

/** Articles à recommander dans le dépôt, du fournisseur s'il est choisi (ADR-017). */
export function usePurchaseSuggestions(
  warehouseId: string | undefined,
  supplierId: string | undefined
) {
  const { purchaseOrders } = useApi()
  const organizationId = useOrganizationId()
  return useQuery({
    queryKey: purchaseOrderKeys.suggestions(
      organizationId,
      warehouseId ?? "",
      supplierId
    ),
    queryFn: () => purchaseOrders.suggestions(warehouseId!, supplierId),
    enabled: !!organizationId && !!warehouseId,
  })
}

/** Toute écriture relit le stock de l'entreprise : commandes, réceptions, valeurs. */
function usePurchaseOrderMutation<Input, Output>(
  mutationFn: (input: Input) => Promise<Output>
) {
  const queryClient = useQueryClient()
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn,
    onSuccess: () => invalidateStock(queryClient, organizationId),
  })
}

export function useSavePurchaseOrder() {
  const { purchaseOrders } = useApi()
  return usePurchaseOrderMutation(
    ({
      id,
      version,
      input,
    }: {
      id: string
      /** Absente : création. */
      version?: number
      input: PurchaseOrderInput
    }) =>
      version === undefined
        ? purchaseOrders.create(id, input)
        : purchaseOrders.update(id, version, input)
  )
}

export function usePurchaseOrderAction() {
  const { purchaseOrders } = useApi()
  return usePurchaseOrderMutation(
    ({ id, action }: { id: string; action: "place" | "cancel" | "close" }) =>
      purchaseOrders[action](id)
  )
}
