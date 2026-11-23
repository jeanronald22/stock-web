"use client"

import {
  keepPreviousData,
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { useOfflineCatalog } from "@/lib/offline/use-offline-catalog"
import { useActiveOrganization } from "@/lib/organization/active-organization"

import { useApi } from "./api-provider"
import { invalidateStock, stockKeys } from "./stock-queries"
import type {
  StockSearch,
  TransferReceiptInput,
  VoucherInput,
  VoucherSearch,
} from "./vouchers"

/** Sous la clé du stock de l'entreprise : un bon enregistré rafraîchit aussi articles et dépôts. */
export const voucherKeys = {
  vouchers: (
    organizationId: string | null,
    search: VoucherSearch,
    page: number,
    size: number
  ) =>
    [...stockKeys.all(organizationId), "vouchers", search, page, size] as const,
  returnable: (organizationId: string | null, id: string) =>
    [...stockKeys.all(organizationId), "returnable", id] as const,
  voucher: (organizationId: string | null, id: string) =>
    [...stockKeys.all(organizationId), "voucher", id] as const,
  stock: (
    organizationId: string | null,
    search: StockSearch,
    page: number,
    size: number
  ) =>
    [...stockKeys.all(organizationId), "levels", search, page, size] as const,
  itemStock: (organizationId: string | null, itemId: string) =>
    [...stockKeys.all(organizationId), "item-stock", itemId] as const,
  heldStock: (organizationId: string | null, warehouseIds: string[]) =>
    [...stockKeys.all(organizationId), "held", warehouseIds] as const,
  stockValue: (organizationId: string | null, warehouseIds: string[]) =>
    [...stockKeys.all(organizationId), "value", warehouseIds] as const,
}

function useOrganizationId() {
  return useActiveOrganization().activeOrganizationId
}

export function useVouchersPage(
  search: VoucherSearch,
  page: number,
  size: number
) {
  const { vouchers } = useApi()
  const organizationId = useOrganizationId()
  return useQuery({
    queryKey: voucherKeys.vouchers(organizationId, search, page, size),
    queryFn: () => vouchers.vouchers(search, page, size),
    placeholderData: keepPreviousData,
    enabled: !!organizationId,
  })
}

export function useVoucher(id: string) {
  const { vouchers } = useApi()
  const organizationId = useOrganizationId()
  return useQuery({
    queryKey: voucherKeys.voucher(organizationId, id),
    queryFn: () => vouchers.voucher(id),
    enabled: !!organizationId && !!id,
  })
}

/** Retour depuis un bon (D31) : ce qui peut encore revenir ; relu à chaque ouverture. */
export function useReturnable(originId: string | undefined) {
  const { vouchers } = useApi()
  const organizationId = useOrganizationId()
  return useQuery({
    queryKey: voucherKeys.returnable(organizationId, originId ?? ""),
    queryFn: () => vouchers.returnable(originId!),
    enabled: !!organizationId && !!originId,
    staleTime: 0,
  })
}

export function useStockPage(search: StockSearch, page: number, size: number) {
  const { vouchers } = useApi()
  const organizationId = useOrganizationId()
  return useQuery({
    queryKey: voucherKeys.stock(organizationId, search, page, size),
    queryFn: () => vouchers.stock(search, page, size),
    placeholderData: keepPreviousData,
    enabled: !!organizationId,
  })
}

/** Stock d'un article, dépôt par dépôt : le disponible affiché pendant la saisie d'une sortie. */
export function useItemStock(itemId: string | undefined) {
  const { vouchers } = useApi()
  const organizationId = useOrganizationId()
  // Stock jamais lu sur ce téléphone, sans réseau : celui de la copie du catalogue (D39).
  const copied = useOfflineCatalog()?.stock[itemId ?? ""]
  return useQuery({
    queryKey: voucherKeys.itemStock(organizationId, itemId ?? ""),
    queryFn: () => vouchers.itemStock(itemId!),
    enabled: !!organizationId && !!itemId,
    placeholderData:
      itemId && copied ? { itemId, warehouses: copied } : undefined,
  })
}

/** Stock de plusieurs articles à la fois, partagé avec useItemStock (même clé de cache). */
export function useItemStocks(itemIds: string[]) {
  const { vouchers } = useApi()
  const organizationId = useOrganizationId()
  return useQueries({
    queries: itemIds.map((itemId) => ({
      queryKey: voucherKeys.itemStock(organizationId, itemId),
      queryFn: () => vouchers.itemStock(itemId),
      enabled: !!organizationId,
    })),
  })
}

/** Ce qui attend un contrôle dans les dépôts filtrés (vides : tous ceux du rôle), ADR-016. */
export function useHeldStock(warehouseIds: string[] = [], enabled = true) {
  const { vouchers } = useApi()
  const organizationId = useOrganizationId()
  return useQuery({
    queryKey: voucherKeys.heldStock(organizationId, warehouseIds),
    queryFn: () => vouchers.heldStock(warehouseIds),
    enabled: enabled && !!organizationId,
  })
}

/** Valeur du stock des dépôts filtrés (vides : tous), pour qui voit les coûts (ADR-015). */
export function useStockValue(warehouseIds: string[], enabled: boolean) {
  const { vouchers } = useApi()
  const organizationId = useOrganizationId()
  return useQuery({
    queryKey: voucherKeys.stockValue(organizationId, warehouseIds),
    queryFn: () => vouchers.stockValue(warehouseIds),
    enabled: enabled && !!organizationId,
  })
}

export function useReceiveTransfer() {
  const { vouchers } = useApi()
  const queryClient = useQueryClient()
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: ({
      transferId,
      id,
      input,
    }: {
      transferId: string
      id: string
      input: TransferReceiptInput
    }) => vouchers.receiveTransfer(transferId, id, input),
    onSuccess: () => invalidateStock(queryClient, organizationId),
  })
}

export function useAddVoucherPhoto() {
  const { vouchers } = useApi()
  const queryClient = useQueryClient()
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) =>
      vouchers.addPhoto(id, file),
    onSuccess: (voucher) =>
      queryClient.setQueryData(
        voucherKeys.voucher(organizationId, voucher.id),
        voucher
      ),
  })
}

export function useRecordVoucher() {
  const { vouchers } = useApi()
  const queryClient = useQueryClient()
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: VoucherInput }) =>
      vouchers.record(id, input),
    onSuccess: () => invalidateStock(queryClient, organizationId),
  })
}
