"use client"

import {
  DownloadIcon,
  EllipsisVerticalIcon,
  LockIcon,
  PackageCheckIcon,
  PrinterIcon,
  TagIcon,
  Undo2Icon,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useFormatter, useTranslations } from "next-intl"
import type { ReactNode } from "react"

import { EmptyState } from "@/components/catalog/empty-state"
import { SearchScene } from "@/components/illustrations/search-scene"
import { useBatchLabel, useQuantityLabel } from "@/components/items/describe"
import { ItemLink } from "@/components/items/item-link"
import { ItemThumb } from "@/components/items/item-thumb"
import { LocationLabel } from "@/components/locations/location-label"
import { PersonName } from "@/components/profile/person-name"
import {
  RecordOffline,
  RecordState,
  recordState,
} from "@/components/records/record-states"
import { useRecordId } from "@/components/records/use-record-id"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { PageBody, PageHeader } from "@/components/workspace/page-header"
import { Badge } from "@/components/ui/badge"
import { useStockAccess } from "@/components/workspace/stock-access"
import { StockPermission } from "@/lib/api/stock"
import { useVoucher } from "@/lib/api/voucher-queries"
import {
  incomingTypes,
  movementOf,
  returnTypeOf,
  supplierTypes,
  TransferState,
  VoucherType,
  type ReturnVoucherType,
  type Voucher,
  type VoucherRef,
} from "@/lib/api/vouchers"
import { useMoney } from "@/lib/money/use-money"
import {
  EntryQueryParams,
  LabelQueryParams,
  RecordRoutes,
  Routes,
} from "@/lib/routes"
import { cn } from "@/lib/utils"

import { useVoucherPdf } from "./use-voucher-pdf"
import { HeldStockBanner } from "./held-stock-banner"
import { VoucherPhotos } from "./voucher-photos"
import {
  DiscrepancyBadge,
  TransferStateBadge,
  VoucherTypeBadge,
} from "./voucher-badges"

/** Bon validé : en lecture seule, une correction passe par un nouveau bon. */
export function VoucherScreen() {
  const t = useTranslations()
  const format = useFormatter()
  const quantityLabel = useQuantityLabel()
  const { money } = useMoney()
  const batchLabel = useBatchLabel()
  const id = useRecordId()
  const voucher = useVoucher(id)
  const { can, covers } = useStockAccess()

  const state = recordState(id, voucher)
  if (state === RecordState.offline) {
    return (
      <RecordOffline
        listLabel={t("vouchers.title")}
        listHref={Routes.vouchers}
      />
    )
  }
  if (state === RecordState.loading) {
    return (
      <PageBody>
        <Skeleton className="h-9 w-64" />
        <Skeleton className="mt-8 h-64 rounded-2xl" />
      </PageBody>
    )
  }
  if (!voucher.data) {
    return (
      <PageBody>
        <EmptyState
          illustration={<SearchScene />}
          title={t("vouchers.notFound")}
          description=""
          action={
            <Link
              href={Routes.vouchers}
              className={buttonVariants({ variant: "outline" })}
            >
              {t("vouchers.title")}
            </Link>
          }
        />
      </PageBody>
    )
  }

  const data = voucher.data
  const receipt = data.type === VoucherType.receipt
  const adjustment = data.type === VoucherType.adjustment
  // Envoi : départ ici, arrivée en destination. Réception de transfert : départ en source.
  const from = data.destination ? data.warehouse : data.source
  const to = data.destination ?? (data.source ? data.warehouse : null)
  const linked = data.receipt ?? data.transfer
  type Fact = { label: string; value: ReactNode }
  // Un fait absent (pas de tiers, pas de motif) vaut null, "" ou false, puis est retiré.
  const candidates: (Fact | null | false | "")[] = [
    ...(from && to
      ? [
          { label: t("vouchers.detail.from"), value: from.name },
          { label: t("vouchers.detail.to"), value: to.name },
        ]
      : [
          { label: t("vouchers.detail.warehouse"), value: data.warehouse.name },
        ]),
    {
      label: t("vouchers.detail.date"),
      value: format.dateTime(new Date(data.occurredAt), { dateStyle: "long" }),
    },
    data.counterparty && {
      label: supplierTypes.has(data.type)
        ? t("vouchers.detail.supplier")
        : t("vouchers.detail.customer"),
      value: <PartyLink voucher={data} />,
    },
    data.reason && {
      label: t("vouchers.detail.reason"),
      value: t(`vouchers.reasons.${data.reason}.label`),
    },
    data.documentReference && {
      label: t("vouchers.detail.reference"),
      value: data.documentReference,
    },
    data.preparedByName && {
      label: t("vouchers.detail.preparedBy"),
      value: (
        <PersonName
          name={data.preparedByName}
          photoUrl={data.preparedByPhotoUrl}
          className="mt-1"
        />
      ),
    },
    {
      label: t("vouchers.detail.createdBy"),
      value: (
        <PersonName
          name={data.createdByName}
          photoUrl={data.createdByPhotoUrl}
          className="mt-1"
        />
      ),
    },
  ]
  const facts = candidates.filter((fact): fact is Fact => !!fact)
  // Une colonne sans rien sur aucune ligne (pas de lot, saisie en unité de base) n'est pas montrée.
  const showBatch = data.lines.some((line) => line.batch)
  const showEntered = data.lines.some((line) => line.packagingName)
  // Prix d'achat, montrés à qui voit les coûts : l'API ne les envoie qu'à lui (ADR-015).
  const showCosts = data.lines.some((line) => line.unitCost != null)
  const amountOf = (line: (typeof data.lines)[number]) =>
    line.unitCost != null ? line.unitCost * line.quantity : null
  const total = data.lines.reduce((sum, line) => sum + (amountOf(line) ?? 0), 0)
  const returnType = returnTypeOf(data.type)
  const canReturn =
    !!returnType &&
    can(StockPermission.recordMovements) &&
    covers(data.warehouse.id)

  return (
    <PageBody>
      <PageHeader
        title={data.number}
        breadcrumbs={[
          { label: t("vouchers.title"), href: Routes.vouchers },
          { label: data.number },
        ]}
        description={t("vouchers.detail.recordedAt", {
          date: format.dateTime(new Date(data.recordedAt), {
            dateStyle: "long",
            timeStyle: "short",
          }),
        })}
        badges={
          <>
            <VoucherTypeBadge type={data.type} />
            {data.transferState && (
              <TransferStateBadge state={data.transferState} />
            )}
            {data.hasDiscrepancy && <DiscrepancyBadge />}
            {data.toInspect && (
              <Badge variant="warning">
                {t("vouchers.inspection.pending")}
              </Badge>
            )}
          </>
        }
        actions={
          <>
            {data.transferState === TransferState.inTransit &&
              data.destination &&
              covers(data.destination.id) &&
              can(StockPermission.recordMovements) && (
                <Link
                  href={RecordRoutes.transferReceipt(data.id)}
                  className={buttonVariants({ size: "lg" })}
                >
                  <PackageCheckIcon />
                  {t("vouchers.receive.action")}
                </Link>
              )}
            {/* Marchandise arrivée : on étiquette ce qui vient d'entrer (D36). */}
            {incomingTypes.has(data.type) && (
              <Link
                href={`${Routes.labels}?${LabelQueryParams.voucher}=${data.id}`}
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                <TagIcon />
                {t("vouchers.detail.labels")}
              </Link>
            )}
            <VoucherMoreActions
              id={data.id}
              number={data.number}
              returnHref={
                canReturn
                  ? `${RETURN_ROUTES[returnType]}?${EntryQueryParams.origin}=${data.id}`
                  : undefined
              }
              returnLabel={
                returnType && t(`vouchers.returns.action.${returnType}`)
              }
            />
          </>
        }
      />
      <dl className="mt-8 grid gap-4 rounded-2xl border p-5 sm:grid-cols-2 lg:flex lg:flex-wrap lg:gap-x-12">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="label-caps">{fact.label}</dt>
            <dd className="mt-0.5 font-semibold">{fact.value}</dd>
          </div>
        ))}
      </dl>

      {linked && (
        <p className="mt-4 text-sm text-muted-foreground">
          {t(
            data.receipt
              ? "vouchers.detail.receivedBy"
              : "vouchers.detail.concludes",
            {
              date: format.dateTime(new Date(linked.occurredAt), {
                dateStyle: "long",
              }),
            }
          )}{" "}
          <Link
            href={RecordRoutes.voucher(linked.id)}
            className="font-mono font-semibold text-foreground hover:underline"
          >
            {linked.number}
          </Link>
        </p>
      )}

      <LinkedVouchers voucher={data} />
      {data.toInspect && <HeldStockBanner className="mt-4" />}

      <div className="mt-6 overflow-hidden rounded-2xl border">
        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-4">
                {t("vouchers.detail.item")}
              </TableHead>
              {showBatch && (
                <TableHead className="hidden sm:table-cell">
                  {t("vouchers.detail.batch")}
                </TableHead>
              )}
              {showEntered && (
                <TableHead className="hidden md:table-cell">
                  {t("vouchers.detail.entered")}
                </TableHead>
              )}
              <TableHead
                className={cn("text-right", showCosts ? "max-sm:pr-4" : "pr-4")}
              >
                {t("vouchers.detail.quantity")}
              </TableHead>
              {showCosts && (
                <TableHead className="hidden pr-4 text-right sm:table-cell">
                  {t("vouchers.detail.amount")}
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.lines.map((line, index) => (
              <TableRow key={`${line.itemId}-${index}`}>
                <TableCell className="py-3 pl-4 whitespace-normal">
                  <div className="flex items-center gap-3">
                    <ItemThumb imageUrl={line.itemImageUrl} />
                    <div className="min-w-0">
                      <ItemLink
                        itemId={line.itemId}
                        className="font-semibold hover:underline"
                      >
                        {line.itemName}
                      </ItemLink>
                      {line.itemReference && (
                        <p className="font-mono text-xs text-muted-foreground">
                          {line.itemReference}
                        </p>
                      )}
                      {line.location && (
                        <LocationLabel
                          location={line.location}
                          className="text-xs"
                        />
                      )}
                      {line.batch && (
                        <p className="text-xs text-muted-foreground sm:hidden">
                          {t("vouchers.detail.batch")}{" "}
                          {batchLabel(line.batch, line)}
                        </p>
                      )}
                    </div>
                  </div>
                </TableCell>
                {showBatch && (
                  <TableCell className="hidden sm:table-cell">
                    {line.batch ? (
                      batchLabel(line.batch, line)
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                )}
                {showEntered && (
                  <TableCell className="hidden num md:table-cell">
                    {line.packagingName ? (
                      `${format.number(line.enteredQuantity)} ${line.packagingName}`
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                )}
                <TableCell
                  className={cn(
                    "text-right num font-semibold",
                    showCosts ? "max-sm:pr-4" : "pr-4"
                  )}
                >
                  {line.decision && (
                    <p className="text-xs font-normal text-muted-foreground">
                      {t(`vouchers.inspection.decisions.${line.decision}`)}
                    </p>
                  )}
                  <MovementLabel
                    movement={movementOf(data.type, line)}
                    format={(quantity) =>
                      quantityLabel(line.baseUnit, quantity)
                    }
                  />
                  {line.expectedQuantity !== null &&
                    (adjustment ? (
                      <p className="text-xs font-normal text-muted-foreground">
                        {t("vouchers.detail.counted", {
                          book: quantityLabel(
                            line.baseUnit,
                            line.expectedQuantity
                          ),
                          counted: quantityLabel(line.baseUnit, line.quantity),
                        })}
                      </p>
                    ) : (
                      line.expectedQuantity !== line.quantity && (
                        <p className="text-xs font-normal text-warning-muted-foreground">
                          {t(
                            receipt
                              ? "vouchers.detail.announced"
                              : "vouchers.detail.expected",
                            {
                              quantity: quantityLabel(
                                line.baseUnit,
                                line.expectedQuantity
                              ),
                            }
                          )}
                        </p>
                      )
                    ))}
                  {/* Téléphone : le montant passe sous la quantité, la colonne ne tiendrait pas. */}
                  {showCosts && line.unitCost != null && (
                    <p className="text-xs font-normal text-muted-foreground sm:hidden">
                      {money(amountOf(line)!)}
                    </p>
                  )}
                </TableCell>
                {showCosts && (
                  <TableCell className="hidden pr-4 text-right num sm:table-cell">
                    {line.unitCost != null ? (
                      <>
                        <span className="font-semibold">
                          {money(amountOf(line)!)}
                        </span>
                        <p className="text-xs text-muted-foreground">
                          {t("vouchers.detail.unitPrice", {
                            price: money(
                              (line.unitCost * line.quantity) /
                                line.enteredQuantity
                            ),
                            unit:
                              line.packagingName ??
                              t(`units.${line.baseUnit}.label`),
                          })}
                        </p>
                      </>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
          {showCosts && (
            <TableFooter className="bg-muted/40">
              <TableRow className="hover:bg-transparent sm:hidden">
                <TableCell colSpan={2} className="px-4">
                  <span className="flex items-baseline justify-between gap-4">
                    <span className="font-medium">
                      {t("vouchers.detail.total")}
                    </span>
                    <span className="num font-semibold">{money(total)}</span>
                  </span>
                </TableCell>
              </TableRow>
              <TableRow className="hidden hover:bg-transparent sm:table-row">
                <TableCell
                  colSpan={2 + (showBatch ? 1 : 0) + (showEntered ? 1 : 0)}
                  className="pl-4 font-medium"
                >
                  {t("vouchers.detail.total")}
                </TableCell>
                <TableCell className="pr-4 text-right num font-semibold">
                  {money(total)}
                </TableCell>
              </TableRow>
            </TableFooter>
          )}
        </Table>
      </div>

      {data.type === VoucherType.damage && (
        <VoucherPhotos
          voucher={data}
          canAdd={
            can(StockPermission.correctStock) && covers(data.warehouse.id)
          }
        />
      )}

      {data.note && (
        <div className="mt-6 rounded-2xl border p-5">
          <p className="text-sm text-muted-foreground">
            {t("vouchers.detail.note")}
          </p>
          <p className="mt-1 whitespace-pre-line">{data.note}</p>
        </div>
      )}
      <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
        <LockIcon className="size-4" aria-hidden />
        {t("vouchers.detail.immutable")}
      </p>
    </PageBody>
  )
}

const RETURN_ROUTES = {
  [VoucherType.customerReturn]: Routes.newCustomerReturn,
  [VoucherType.supplierReturn]: Routes.newSupplierReturn,
} as const satisfies Record<ReturnVoucherType, string>

/** Le tiers, avec un lien vers sa fiche quand il vient de l'annuaire. */
function PartyLink({ voucher }: { voucher: Voucher }) {
  const href = voucher.customerId
    ? RecordRoutes.customer(voucher.customerId)
    : voucher.supplierId
      ? RecordRoutes.supplier(voucher.supplierId)
      : null
  if (!href) return voucher.counterparty
  return (
    <Link href={href} className="hover:underline">
      {voucher.counterparty}
    </Link>
  )
}

/** Retour : son bon d'origine ; sortie ou réception : ses retours ; ajustement : son inventaire. */
function LinkedVouchers({ voucher }: { voucher: Voucher }) {
  const t = useTranslations("vouchers.detail")
  const link = (ref: VoucherRef) => (
    <Link
      key={ref.id}
      href={RecordRoutes.voucher(ref.id)}
      className="font-mono font-semibold text-foreground hover:underline"
    >
      {ref.number}
    </Link>
  )
  return (
    <>
      {voucher.origin && (
        <p className="mt-4 text-sm text-muted-foreground">
          {t("returnOf")} {link(voucher.origin)}
        </p>
      )}
      {voucher.returns.length > 0 && (
        <p className="mt-4 flex flex-wrap gap-x-2 text-sm text-muted-foreground">
          {t("returns", { count: voucher.returns.length })}
          {voucher.returns.map(link)}
        </p>
      )}
      {voucher.inventoryId && (
        <p className="mt-4 text-sm text-muted-foreground">
          {t("closesInventory")}{" "}
          <Link
            href={RecordRoutes.inventory(voucher.inventoryId)}
            className="font-semibold text-foreground hover:underline"
          >
            {t("seeInventory")}
          </Link>
        </p>
      )}
    </>
  )
}

/** « + 12 pièces », « − 3 pièces », ou « inchangé » pour un comptage conforme. */
function MovementLabel({
  movement,
  format,
}: {
  movement: number
  format: (quantity: number) => string
}) {
  const t = useTranslations("vouchers.detail")
  if (movement === 0)
    return <span className="text-muted-foreground">{t("unchanged")}</span>
  return (
    <>
      {movement > 0 ? "+" : "−"} {format(Math.abs(movement))}
    </>
  )
}

/**
 * Imprimer reste à un geste ; le PDF et le retour, plus rares, passent dans « … ». Le retour
 * n'apparaît que pour un bon qui en admet un, et à qui peut l'enregistrer.
 */
function VoucherMoreActions({
  id,
  number,
  returnHref,
  returnLabel,
}: {
  id: string
  number: string
  returnHref?: string
  returnLabel?: string | null
}) {
  const t = useTranslations("vouchers")
  const router = useRouter()
  const pdf = useVoucherPdf()
  return (
    <>
      <Button
        variant="outline"
        size="lg"
        disabled={pdf.busy}
        onClick={() => void pdf.print(id)}
      >
        {pdf.busy ? <Spinner /> : <PrinterIcon />}
        {t("print.action")}
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="outline"
              size="icon-lg"
              aria-label={t("menu.open", { number })}
            />
          }
        >
          <EllipsisVerticalIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuItem
            disabled={pdf.busy}
            onClick={() => void pdf.download(id)}
          >
            <DownloadIcon />
            {t("print.download")}
          </DropdownMenuItem>
          {returnHref && returnLabel && (
            <DropdownMenuItem onClick={() => router.push(returnHref)}>
              <Undo2Icon />
              {returnLabel}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}
