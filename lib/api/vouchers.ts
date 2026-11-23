import type { ApiClient } from "./http"
import { isProblem, ProblemCode } from "./problem"
import {
  EntryDirection,
  ItemImageRules,
  query,
  type BaseUnit,
  type Item,
  type LocationRef,
  type Page,
  type StockState,
} from "./stock"

/** Routes des bons et du stock (stock-api, StockApi). */
export const VoucherPaths = {
  vouchers: "/v1/vouchers",
  voucher: (id: string) => `/v1/vouchers/${id}`,
  transferReceipt: (id: string) => `/v1/vouchers/${id}/receipt`,
  photos: (id: string) => `/v1/vouchers/${id}/photos`,
  returnable: (id: string) => `/v1/vouchers/${id}/returnable`,
  stock: "/v1/stock",
  itemStock: (itemId: string) => `/v1/stock/items/${itemId}`,
  /** Valeur du stock au coût moyen (ADR-015). */
  stockValue: "/v1/stock/value",
  /** Ce qui attend un contrôle (ADR-016). */
  heldStock: "/v1/stock/held",
} as const

export const VoucherQueryParams = {
  type: "type",
  warehouseId: "warehouseId",
  supplierId: "supplierId",
  customerId: "customerId",
  itemId: "itemId",
  categoryId: "categoryId",
  stockState: "stockState",
  from: "from",
  to: "to",
  order: "order",
  transferState: "transferState",
  discrepancy: "discrepancy",
  search: "q",
  page: "page",
  size: "size",
} as const

/** Mêmes limites que l'API (stock-api, StockLimits). */
export const VoucherLimits = {
  batch: 60,
  /** Nuance ou calibre d'un lot (stock-api, StockLimits.BATCH_TRAIT). */
  batchTrait: 20,
  counterparty: 120,
  documentReference: 60,
  note: 500,
  lines: 200,
} as const

/** Transfert (D27) : l'envoi sort le stock du départ, sa réception l'entre à l'arrivée. */
export const voucherTypes = [
  "RECEIPT",
  "ISSUE",
  "TRANSFER_OUT",
  "TRANSFER_IN",
  "DAMAGE",
  "ADJUSTMENT",
  "CUSTOMER_RETURN",
  "SUPPLIER_RETURN",
  "INSPECTION",
] as const
export type VoucherType = (typeof voucherTypes)[number]
export const VoucherType = {
  receipt: "RECEIPT",
  issue: "ISSUE",
  transferOut: "TRANSFER_OUT",
  transferIn: "TRANSFER_IN",
  damage: "DAMAGE",
  adjustment: "ADJUSTMENT",
  customerReturn: "CUSTOMER_RETURN",
  supplierReturn: "SUPPLIER_RETURN",
  /** Contrôle de ce qui est mis de côté (ADR-016) : remise en stock ou rebut, ligne par ligne. */
  inspection: "INSPECTION",
} as const satisfies Record<string, VoucherType>

/** Décision d'une ligne de contrôle (stock-api, InspectionDecision). */
export type InspectionDecision = "RESTOCK" | "SCRAP"
export const InspectionDecision = {
  restock: "RESTOCK",
  scrap: "SCRAP",
} as const satisfies Record<string, InspectionDecision>

/** Retour (D31) : le type du bon dont il peut partir (une sortie, une réception). */
export const returnOrigins = {
  [VoucherType.customerReturn]: VoucherType.issue,
  [VoucherType.supplierReturn]: VoucherType.receipt,
} as const satisfies Partial<Record<VoucherType, VoucherType>>
export type ReturnVoucherType = keyof typeof returnOrigins

export function isReturnType(type: VoucherType): type is ReturnVoucherType {
  return type in returnOrigins
}

/** Le retour qui part d'un bon de ce type, s'il y en a un. */
export function returnTypeOf(type: VoucherType): ReturnVoucherType | undefined {
  return (Object.keys(returnOrigins) as ReturnVoucherType[]).find(
    (candidate) => returnOrigins[candidate] === type
  )
}

/** Le tiers vient de l'annuaire des fournisseurs, ou de celui des clients (D30). */
export const supplierTypes: ReadonlySet<VoucherType> = new Set([
  VoucherType.receipt,
  VoucherType.supplierReturn,
])
export const customerTypes: ReadonlySet<VoucherType> = new Set([
  VoucherType.issue,
  VoucherType.customerReturn,
])

/** Casse et ajustement corrigent le stock : droit de correction, motif obligatoire (D28). */
export const correctionTypes: ReadonlySet<VoucherType> = new Set([
  VoucherType.damage,
  VoucherType.adjustment,
])

/** Motifs proposés pour chaque type (stock-api, VoucherReason) ; « autre » demande une note. */
export const voucherReasons = {
  [VoucherType.damage]: ["BROKEN", "DAMAGED", "EXPIRED", "LOST", "OTHER"],
  [VoucherType.adjustment]: ["COUNT", "ENTRY_ERROR", "OTHER"],
} as const
/** Clôture d'un inventaire (D32) : posé par l'API, jamais proposé à la saisie. */
export const INVENTORY_REASON = "INVENTORY"
/** Stock de départ d'un catalogue importé (D36) : posé par l'API, jamais proposé à la saisie. */
export const OPENING_REASON = "OPENING"
export type VoucherReason =
  | (typeof voucherReasons)[typeof VoucherType.damage][number]
  | (typeof voucherReasons)[typeof VoucherType.adjustment][number]
  | typeof INVENTORY_REASON
  | typeof OPENING_REASON
export const OTHER_REASON = "OTHER" satisfies VoucherReason

/** Photos d'une casse (stock-api, StockLimits.PHOTOS_PER_VOUCHER). */
export const MAX_VOUCHER_PHOTOS = 5

/** Bons qui font entrer du stock dans leur dépôt ; un ajustement va dans les deux sens. */
export const incomingTypes: ReadonlySet<VoucherType> = new Set([
  VoucherType.receipt,
  VoucherType.transferIn,
  VoucherType.customerReturn,
])

/** Sens de saisie d'un bon (D36) : ses lignes partent du conditionnement proposé d'office dans ce sens. */
export function entryDirectionOf(type: VoucherType): EntryDirection {
  return incomingTypes.has(type) ? EntryDirection.receipt : EntryDirection.issue
}

/** Mouvement signé d'une ligne, en unité de base : l'ajustement va du théorique au compté. */
export function movementOf(
  type: VoucherType,
  line: Pick<VoucherLine, "quantity" | "expectedQuantity"> & {
    decision?: InspectionDecision | null
  }
): number {
  if (type === VoucherType.adjustment)
    return line.quantity - (line.expectedQuantity ?? 0)
  // Contrôle : ce qui est remis en stock entre dans le disponible ; le rebut sort du stock.
  if (type === VoucherType.inspection)
    return line.decision === InspectionDecision.scrap
      ? -line.quantity
      : line.quantity
  return incomingTypes.has(type) ? line.quantity : -line.quantity
}

/**
 * Bons saisis dans l'écran de saisie ; la réception d'un transfert part de l'envoi, le contrôle de
 * ce qui est mis de côté (écran de contrôle).
 */
export type EntryType = Exclude<
  VoucherType,
  typeof VoucherType.transferIn | typeof VoucherType.inspection
>

/** État d'un envoi de transfert, déduit de sa réception (stock-api, TransferState). */
export type TransferState = "IN_TRANSIT" | "RECEIVED"
export const TransferState = {
  inTransit: "IN_TRANSIT",
  received: "RECEIVED",
} as const satisfies Record<string, TransferState>

/** Bon lié : l'autre bon d'un transfert, le bon d'origine d'un retour, ou ses retours. */
export type VoucherRef = { id: string; number: string; occurredAt: string }

export type WarehouseRef = { id: string; name: string }

/** Ordre de la liste des bons, par date de l'opération (stock-api, VoucherOrder). */
export const voucherOrders = ["NEWEST_FIRST", "OLDEST_FIRST"] as const
export type VoucherOrder = (typeof voucherOrders)[number]
export const VoucherOrder = {
  newestFirst: "NEWEST_FIRST",
  oldestFirst: "OLDEST_FIRST",
} as const satisfies Record<string, VoucherOrder>

export type VoucherSummary = {
  id: string
  number: string
  type: VoucherType
  warehouse: WarehouseRef
  occurredAt: string
  supplierId: string | null
  customerId: string | null
  counterparty: string | null
  lineCount: number
  /** Qui a validé le bon : son nom, et le lien signé vers sa photo de profil (D46) ou null. */
  createdByName: string
  createdByPhotoUrl: string | null
  /** Envoi de transfert : dépôt d'arrivée et état. */
  destination: WarehouseRef | null
  transferState: TransferState | null
  reason: VoucherReason | null
  /** Une ligne reçue autrement qu'attendu (bon de livraison, transfert). */
  hasDiscrepancy: boolean
  /** Recherche par article : son mouvement net sur ce bon, en unité de base. */
  itemMovement: number | null
}

export type VoucherLine = {
  itemId: string
  itemName: string
  itemReference: string | null
  /** Lien signé vers la photo, relatif à l'API (voir useFileUrl) ; null sans photo. */
  itemImageUrl: string | null
  baseUnit: BaseUnit
  /** En unité de base. */
  quantity: number
  enteredQuantity: number
  packagingName: string | null
  batch: string | null
  /** Attendu : envoyé (transfert), annoncé (bon de livraison) ou théorique (ajustement). */
  expectedQuantity: number | null
  /** Caractéristiques du lot (D35) et sa date limite, AAAA-MM-JJ (D44). */
  shade: string | null
  caliber: string | null
  expiresOn: string | null
  /** Emplacement actuel de l'article dans le dépôt du bon (D37). */
  location: LocationRef | null
  /** Réception : prix saisi par unité de base, pour qui voit les coûts (ADR-015). */
  unitCost?: number | null
  /** Bon de contrôle : remise en stock ou rebut (ADR-016). */
  decision?: InspectionDecision | null
}

export type Voucher = Omit<VoucherSummary, "lineCount"> & {
  documentReference: string | null
  note: string | null
  lines: VoucherLine[]
  recordedAt: string
  /** Réception de transfert : le dépôt de départ. */
  source: WarehouseRef | null
  /** Envoi : sa réception (null en transit). Réception : l'envoi qu'elle conclut. */
  receipt: VoucherRef | null
  transfer: VoucherRef | null
  /** Liens signés vers les photos (casse), relatifs à l'API (voir useFileUrl). */
  photoUrls: string[]
  customerId: string | null
  /** Retour : le bon dont il part. Sortie ou réception : les retours qui en partent (D31). */
  origin: VoucherRef | null
  returns: VoucherRef[]
  /** Ajustement de clôture : l'inventaire dont il porte les écarts (D32). */
  inventoryId: string | null
  /** Bon issu d'une demande (D33) : qui l'a préparé ; createdByName l'a validé. */
  preparedByName: string | null
  preparedByPhotoUrl: string | null
  /** Retour client mis de côté pour contrôle (ADR-016) ; absent d'un bon gardé hors ligne avant. */
  toInspect?: boolean
}

export type VoucherLineInput = {
  itemId: string
  quantity: number
  /** Absent : quantité dans l'unité de base. */
  packagingName?: string
  batch?: string
  /** Réception : quantité annoncée par le bon de livraison, dans la même unité. */
  expectedQuantity?: number
  /** Réception d'un article suivi par lot : nuance et calibre du lot (D35), date limite AAAA-MM-JJ (D44). */
  shade?: string
  caliber?: string
  expiresOn?: string
  /** Réception : prix d'une unité saisie (un carton si packagingName), facultatif (ADR-015). */
  unitCost?: number
  /** Bon de contrôle : remise en stock ou rebut (ADR-016). */
  decision?: InspectionDecision
  /** Réception d'une commande : la position de la ligne commandée (ADR-017). */
  purchaseOrderLine?: number
}

export type VoucherInput = {
  type: VoucherType
  warehouseId: string
  /** Réception, retour fournisseur : fournisseur de l'annuaire ; son nom remplace counterparty. */
  supplierId?: string
  /** Sortie, retour client : client ou chantier de l'annuaire (D30). */
  customerId?: string
  /** Retour : le bon dont il part ; tiers et référence en sont repris (D31). */
  originVoucherId?: string
  occurredAt?: string
  counterparty?: string
  documentReference?: string
  note?: string
  /** Envoi de transfert : le dépôt d'arrivée. */
  destinationWarehouseId?: string
  /** Casse et ajustement : le motif. */
  reason?: VoucherReason
  /** Retour client mis de côté pour contrôle (ADR-016). */
  toInspect?: boolean
  /** Réception : le bon de commande qu'elle livre (ADR-017). */
  purchaseOrderId?: string
  lines: VoucherLineInput[]
}

/** Réception d'un transfert : quantité reçue de chaque ligne de l'envoi, dans l'ordre. */
export type TransferReceiptInput = {
  occurredAt?: string
  note?: string
  lines: { quantity: number }[]
}

/** Ce qui peut encore revenir d'une ligne du bon d'origine, en unité de base. */
export type ReturnableLine = {
  item: Item
  batch: string | null
  quantity: number
  returned: number
  remaining: number
}
export type Returnable = {
  origin: VoucherRef
  type: VoucherType
  /** Dépôt du bon d'origine, proposé pour le retour. */
  warehouse: WarehouseRef
  counterparty: string | null
  lines: ReturnableLine[]
}

/** Manque renvoyé par l'API quand une sortie dépasse le stock (champ « shortages »). */
export type Shortage = {
  itemId: string
  batch: string
  requested: number
  available: number
}

const SHORTAGES_FIELD = "shortages"

/** Manques d'une sortie refusée ; vide pour toute autre erreur. */
export function shortagesOf(error: unknown): Shortage[] {
  if (!isProblem(error, ProblemCode.insufficientStock)) return []
  const shortages = error.body[SHORTAGES_FIELD]
  return Array.isArray(shortages) ? (shortages as Shortage[]) : []
}

/** Stock d'un lot, avec sa nuance et son calibre (D35) pour choisir le bon, et sa date limite (D44). */
export type BatchQuantity = {
  batch: string | null
  quantity: number
  shade: string | null
  caliber: string | null
  /** AAAA-MM-JJ ; null : le lot ne périme pas, ou sa date n'a pas été saisie. */
  expiresOn: string | null
}
/** Dépôt où l'article est au seuil ou en dessous, ou en rupture. */
export type StockAlert = {
  warehouse: WarehouseRef
  state: StockState
  quantity: number
  minQuantity: number
}
export type StockRow = {
  item: Item
  quantity: number
  batches: BatchQuantity[]
  /** La plus grave des alertes ; OK sans alerte. */
  state: StockState
  /** Dans les dépôts filtrés, rupture d'abord. */
  alerts: StockAlert[]
}
export type WarehouseStock = {
  warehouse: WarehouseRef
  /** Disponible. */
  quantity: number
  batches: BatchQuantity[]
  /** Mis de côté pour contrôle (ADR-016), hors du disponible ; absent d'une copie hors ligne. */
  held?: number
}

/** Ce qui attend un contrôle dans un dépôt, article et lot (ADR-016). */
export type HeldStock = {
  item: Item
  warehouse: WarehouseRef
  batch: string | null
  quantity: number
}
/**
 * Valorisation d'un article (ADR-015), pour qui voit les coûts. Coûts par unité de base ;
 * [averageCost] nul : aucun prix connu. [value] : son stock dans les dépôts du rôle.
 */
export type ItemValuation = {
  averageCost: number | null
  value: number | null
  /** Dernier prix saisi à une réception : il préremplit la suivante. */
  lastPurchaseCost: number | null
}
export type ItemStock = {
  itemId: string
  warehouses: WarehouseStock[]
  /** Absente pour qui ne voit pas les coûts. */
  valuation?: ItemValuation | null
}

/** Valeur du stock au coût moyen ; [unvaluedItems] : articles en stock sans aucun prix connu. */
export type StockValue = { value: number; unvaluedItems: number }

/** [from] et [to] : jours inclus (AAAA-MM-JJ), comptés dans le fuseau des dépôts par l'API. */
export type VoucherSearch = {
  types?: VoucherType[]
  transferState?: TransferState
  /** Réceptions qui ne correspondent pas à l'attendu. */
  discrepancy?: boolean
  warehouseIds?: string[]
  supplierId?: string
  customerId?: string
  /** Bons qui portent cet article (historique de sa fiche). */
  itemId?: string
  from?: string
  to?: string
  order?: VoucherOrder
}
export type StockSearch = {
  text?: string
  warehouseIds?: string[]
  categoryId?: string
  stockStates?: StockState[]
}

export const voucherApi = (send: ApiClient) => {
  const scoped = { organizationScoped: true } as const
  return {
    vouchers: (search: VoucherSearch, page: number, size: number) =>
      send<Page<VoucherSummary>>({
        ...scoped,
        method: "GET",
        path:
          VoucherPaths.vouchers +
          query({
            [VoucherQueryParams.type]: search.types,
            [VoucherQueryParams.transferState]: search.transferState,
            [VoucherQueryParams.discrepancy]: search.discrepancy
              ? String(true)
              : undefined,
            [VoucherQueryParams.warehouseId]: search.warehouseIds,
            [VoucherQueryParams.supplierId]: search.supplierId,
            [VoucherQueryParams.customerId]: search.customerId,
            [VoucherQueryParams.itemId]: search.itemId,
            [VoucherQueryParams.from]: search.from,
            [VoucherQueryParams.to]: search.to,
            [VoucherQueryParams.order]: search.order,
            [VoucherQueryParams.page]: page,
            [VoucherQueryParams.size]: size,
          }),
      }),
    receiveTransfer: (
      transferId: string,
      id: string,
      input: TransferReceiptInput
    ) =>
      send<Voucher>({
        ...scoped,
        method: "POST",
        path: VoucherPaths.transferReceipt(transferId),
        body: { id, ...input },
      }),
    returnable: (id: string) =>
      send<Returnable>({
        ...scoped,
        method: "GET",
        path: VoucherPaths.returnable(id),
      }),
    addPhoto: (id: string, file: File) => {
      const body = new FormData()
      body.append(ItemImageRules.part, file)
      return send<Voucher>({
        ...scoped,
        method: "POST",
        path: VoucherPaths.photos(id),
        body,
      })
    },
    voucher: (id: string) =>
      send<Voucher>({
        ...scoped,
        method: "GET",
        path: VoucherPaths.voucher(id),
      }),
    record: (id: string, input: VoucherInput) =>
      send<Voucher>({
        ...scoped,
        method: "POST",
        path: VoucherPaths.vouchers,
        body: { id, ...input },
      }),
    stock: (search: StockSearch, page: number, size: number) =>
      send<Page<StockRow>>({
        ...scoped,
        method: "GET",
        path:
          VoucherPaths.stock +
          query({
            [VoucherQueryParams.search]: search.text,
            [VoucherQueryParams.warehouseId]: search.warehouseIds,
            [VoucherQueryParams.categoryId]: search.categoryId,
            [VoucherQueryParams.stockState]: search.stockStates,
            [VoucherQueryParams.page]: page,
            [VoucherQueryParams.size]: size,
          }),
      }),
    itemStock: (itemId: string) =>
      send<ItemStock>({
        ...scoped,
        method: "GET",
        path: VoucherPaths.itemStock(itemId),
      }),
    heldStock: (warehouseIds: string[]) =>
      send<HeldStock[]>({
        ...scoped,
        method: "GET",
        path:
          VoucherPaths.heldStock +
          query({ [VoucherQueryParams.warehouseId]: warehouseIds }),
      }),
    stockValue: (warehouseIds: string[]) =>
      send<StockValue>({
        ...scoped,
        method: "GET",
        path:
          VoucherPaths.stockValue +
          query({ [VoucherQueryParams.warehouseId]: warehouseIds }),
      }),
  }
}
