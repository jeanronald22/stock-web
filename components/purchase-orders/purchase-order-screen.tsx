"use client"

import {
  FileDownIcon,
  PackageCheckIcon,
  PencilIcon,
  SendIcon,
} from "lucide-react"
import Link from "next/link"
import { useFormatter, useTranslations } from "next-intl"
import { toast } from "sonner"

import { EmptyState } from "@/components/catalog/empty-state"
import { SearchScene } from "@/components/illustrations/search-scene"
import { useQuantityLabel } from "@/components/items/describe"
import { ItemThumb } from "@/components/items/item-thumb"
import { useRecordId } from "@/components/records/use-record-id"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { PageBody, PageHeader } from "@/components/workspace/page-header"
import { useStockAccess } from "@/components/workspace/stock-access"
import {
  usePurchaseOrder,
  usePurchaseOrderAction,
} from "@/lib/api/purchase-order-queries"
import {
  PurchaseOrderStatus,
  receivableStatuses,
  type PurchaseOrder,
} from "@/lib/api/purchase-orders"
import { StockPermission } from "@/lib/api/stock"
import { useErrorMessage } from "@/lib/api/use-error-message"
import { useMoney } from "@/lib/money/use-money"
import { EntryQueryParams, RecordRoutes, Routes } from "@/lib/routes"
import { cn } from "@/lib/utils"

import { PurchaseOrderBadge } from "./purchase-order-badge"
import { usePurchaseOrderPdf } from "./use-purchase-order-pdf"

export function PurchaseOrderScreen() {
  const t = useTranslations()
  const id = useRecordId()
  const order = usePurchaseOrder(id ?? undefined)
  if (order.isPending)
    return (
      <PageBody>
        <Skeleton className="h-9 w-64" />
        <Skeleton className="mt-8 h-64 rounded-2xl" />
      </PageBody>
    )
  if (!order.data)
    return (
      <PageBody>
        <EmptyState
          illustration={<SearchScene />}
          title={t("purchaseOrders.notFound.title")}
          description={t("purchaseOrders.notFound.description")}
          action={
            <Link
              href={Routes.purchaseOrders}
              className={buttonVariants({ variant: "outline" })}
            >
              {t("purchaseOrders.title")}
            </Link>
          }
        />
      </PageBody>
    )
  return <PurchaseOrderDetails order={order.data} />
}

function PurchaseOrderDetails({ order }: { order: PurchaseOrder }) {
  const t = useTranslations()
  const format = useFormatter()
  const quantityLabel = useQuantityLabel()
  const errorMessage = useErrorMessage()
  const { money } = useMoney()
  const { can, covers } = useStockAccess()
  const action = usePurchaseOrderAction()
  const pdf = usePurchaseOrderPdf()
  const manages =
    can(StockPermission.managePurchases) && covers(order.warehouse.id)
  const receives =
    can(StockPermission.recordMovements) &&
    covers(order.warehouse.id) &&
    receivableStatuses.has(order.status)
  const showCosts = order.lines.some((line) => line.unitCost !== null)

  const run = (kind: "place" | "cancel" | "close") =>
    action.mutate(
      { id: order.id, action: kind },
      {
        onSuccess: () => toast.success(t(`purchaseOrders.actions.${kind}Done`)),
        onError: (error) => toast.error(errorMessage(error)),
      }
    )
  const day = (iso: string) =>
    format.dateTime(new Date(iso), { dateStyle: "long" })

  return (
    <PageBody>
      <PageHeader
        title={order.number}
        badges={<PurchaseOrderBadge status={order.status} />}
        description={t("purchaseOrders.detail.createdBy", {
          name: order.createdByName,
          date: day(order.createdAt),
        })}
        breadcrumbs={[
          { label: t("purchaseOrders.title"), href: Routes.purchaseOrders },
          { label: order.number },
        ]}
        actions={
          <>
            {receives && (
              <Link
                href={`${Routes.newReceipt}?${EntryQueryParams.purchaseOrder}=${order.id}`}
                className={buttonVariants()}
              >
                <PackageCheckIcon />
                {t("purchaseOrders.actions.receive")}
              </Link>
            )}
            {/* À envoyer au fournisseur : pour qui gère les commandes, une fois passée. */}
            {manages && order.status !== PurchaseOrderStatus.draft && (
              <Button
                variant="outline"
                disabled={pdf.busy}
                onClick={() => void pdf.download(order.id)}
              >
                <FileDownIcon />
                {t("purchaseOrders.actions.pdf")}
              </Button>
            )}
            {manages && order.status === PurchaseOrderStatus.draft && (
              <>
                <Button
                  disabled={action.isPending}
                  onClick={() => run("place")}
                >
                  <SendIcon />
                  {t("purchaseOrders.actions.place")}
                </Button>
                <Link
                  href={RecordRoutes.purchaseOrderEdit(order.id)}
                  className={buttonVariants({ variant: "outline" })}
                >
                  <PencilIcon />
                  {t("purchaseOrders.actions.edit")}
                </Link>
              </>
            )}
            {manages &&
              (order.status === PurchaseOrderStatus.draft ||
                order.status === PurchaseOrderStatus.ordered) && (
                <Confirm
                  label={t("purchaseOrders.actions.cancel")}
                  title={t("purchaseOrders.actions.cancelTitle")}
                  description={t("purchaseOrders.actions.cancelDescription")}
                  onConfirm={() => run("cancel")}
                />
              )}
            {manages &&
              order.status === PurchaseOrderStatus.partiallyReceived && (
                <Confirm
                  label={t("purchaseOrders.actions.close")}
                  title={t("purchaseOrders.actions.closeTitle")}
                  description={t("purchaseOrders.actions.closeDescription")}
                  onConfirm={() => run("close")}
                />
              )}
          </>
        }
      />

      <dl className="mt-6 grid gap-x-8 gap-y-4 rounded-2xl border p-5 sm:grid-cols-3">
        <Fact label={t("purchaseOrders.form.supplier")}>
          {order.supplier.name}
        </Fact>
        <Fact label={t("purchaseOrders.form.warehouse")}>
          {order.warehouse.name}
        </Fact>
        <Fact label={t("purchaseOrders.form.expectedOn")}>
          {order.expectedOn ? day(`${order.expectedOn}T12:00:00`) : "—"}
        </Fact>
      </dl>

      {order.overReceived && (
        <p className="mt-4 rounded-xl border border-warning/40 bg-warning-muted/50 p-3 text-sm text-warning-muted-foreground">
          {t("purchaseOrders.detail.overReceived")}
        </p>
      )}

      <div className="mt-6 overflow-hidden rounded-2xl border">
        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-4">
                {t("vouchers.detail.item")}
              </TableHead>
              <TableHead className="text-right">
                {t("purchaseOrders.detail.ordered")}
              </TableHead>
              <TableHead className="hidden text-right sm:table-cell">
                {t("purchaseOrders.detail.received")}
              </TableHead>
              <TableHead className={cn("text-right", !showCosts && "pr-4")}>
                {t("purchaseOrders.detail.remaining")}
              </TableHead>
              {showCosts && (
                <TableHead className="hidden pr-4 text-right md:table-cell">
                  {t("vouchers.detail.amount")}
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {order.lines.map((line) => (
              <TableRow key={line.position}>
                <TableCell className="py-3 pl-4">
                  <span className="flex items-center gap-3">
                    <ItemThumb imageUrl={line.item.imageUrl} />
                    <span className="min-w-0">
                      <Link
                        href={RecordRoutes.item(line.item.id)}
                        className="font-semibold hover:underline"
                      >
                        {line.item.name}
                      </Link>
                      {line.packagingName && (
                        <span className="block text-xs text-muted-foreground">
                          {format.number(line.enteredQuantity)}{" "}
                          {line.packagingName}
                        </span>
                      )}
                    </span>
                  </span>
                </TableCell>
                <TableCell className="text-right num">
                  {quantityLabel(line.item.baseUnit, line.quantity)}
                </TableCell>
                <TableCell className="hidden text-right num sm:table-cell">
                  {quantityLabel(line.item.baseUnit, line.received)}
                </TableCell>
                <TableCell
                  className={cn(
                    "text-right num font-semibold",
                    !showCosts && "pr-4",
                    line.remaining === 0 && "text-success-muted-foreground"
                  )}
                >
                  {quantityLabel(line.item.baseUnit, line.remaining)}
                </TableCell>
                {showCosts && (
                  <TableCell className="hidden pr-4 text-right num md:table-cell">
                    {line.unitCost !== null ? (
                      <>
                        {money(line.unitCost * line.quantity)}
                        <span className="block text-xs text-muted-foreground">
                          {t("vouchers.detail.unitPrice", {
                            price: money(
                              (line.unitCost * line.quantity) /
                                line.enteredQuantity
                            ),
                            unit:
                              line.packagingName ??
                              t(`units.${line.item.baseUnit}.label`),
                          })}
                        </span>
                      </>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {order.total !== null && (
          <div className="flex items-baseline justify-between border-t bg-muted/40 px-4 py-3">
            <span className="font-medium">
              {t("purchaseOrders.form.total")}
            </span>
            <span className="num font-semibold">{money(order.total)}</span>
          </div>
        )}
      </div>

      {order.receipts.length > 0 && (
        <section className="mt-6">
          <h2 className="font-semibold tracking-[-0.01em]">
            {t("purchaseOrders.detail.receipts")}
          </h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {order.receipts.map((receipt) => (
              <li key={receipt.id}>
                <Link
                  href={RecordRoutes.voucher(receipt.id)}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  <span className="num">{receipt.number}</span>
                  <span className="text-muted-foreground">
                    {format.dateTime(new Date(receipt.occurredAt), {
                      dateStyle: "medium",
                    })}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {order.note && (
        <p className="mt-6 rounded-2xl border p-5 text-sm whitespace-pre-line">
          {order.note}
        </p>
      )}
    </PageBody>
  )
}

function Fact({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div>
      <dt className="label-caps">{label}</dt>
      <dd className="mt-1 font-semibold">{children}</dd>
    </div>
  )
}

function Confirm({
  label,
  title,
  description,
  onConfirm,
}: {
  label: string
  title: string
  description: string
  onConfirm: () => void
}) {
  const t = useTranslations("common")
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="outline">{label}</Button>} />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
          <AlertDialogCancel variant="destructive" onClick={onConfirm}>
            {label}
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
