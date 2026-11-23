"use client"

import { useQueryClient } from "@tanstack/react-query"
import { useFormatter, useTranslations } from "next-intl"
import { useCallback, useState } from "react"
import { toast } from "sonner"

import { useQuantityLabel } from "@/components/items/describe"
import { usePdfLetterhead } from "@/components/pdf/use-pdf-letterhead"
import { useApi } from "@/lib/api/api-provider"
import { purchaseOrderKeys } from "@/lib/api/purchase-order-queries"
import type { PurchaseOrder } from "@/lib/api/purchase-orders"
import { useErrorMessage } from "@/lib/api/use-error-message"
import { useMoney } from "@/lib/money/use-money"
import { useActiveOrganization } from "@/lib/organization/active-organization"
import type { PdfLetterhead } from "@/lib/pdf/pdf-letterhead"
import { downloadBlob } from "@/lib/pdf/pdf-output"
import type { VoucherPdfData } from "@/lib/vouchers/pdf/voucher-pdf-data"

const PDF_EXTENSION = ".pdf"
const EMPTY = "—"

/**
 * Bon de commande en PDF, à envoyer au fournisseur (ADR-017) : même mise en page que les bons, au nom
 * de l'entreprise. Colonnes : article, quantité commandée, prix unitaire, montant.
 */
export function usePurchaseOrderPdf() {
  const t = useTranslations("purchaseOrders")
  const format = useFormatter()
  const quantityLabel = useQuantityLabel()
  const { money } = useMoney()
  const errorMessage = useErrorMessage()
  const queryClient = useQueryClient()
  const { purchaseOrders } = useApi()
  const { activeOrganizationId } = useActiveOrganization()
  const pdf = usePdfLetterhead()
  const [busy, setBusy] = useState(false)

  const toData = useCallback(
    (order: PurchaseOrder, letterhead: PdfLetterhead): VoucherPdfData => {
      const day = (iso: string) =>
        format.dateTime(new Date(iso), { dateStyle: "long" })
      return {
        fileName: order.number + PDF_EXTENSION,
        letterhead,
        title: t("pdf.title"),
        number: order.number,
        facts: [
          { label: t("form.supplier"), value: order.supplier.name },
          { label: t("form.warehouse"), value: order.warehouse.name },
          {
            label: t("pdf.orderedOn"),
            value: day(order.orderedAt ?? order.createdAt),
          },
          {
            label: t("form.expectedOn"),
            value: order.expectedOn
              ? day(`${order.expectedOn}T12:00:00`)
              : EMPTY,
          },
        ],
        columns: {
          item: t("pdf.item"),
          batch: t("pdf.quantity"),
          entered: t("pdf.unitPrice"),
          quantity: t("pdf.amount"),
        },
        lines: order.lines.map((line) => ({
          name: line.item.name,
          reference: line.item.reference,
          location: null,
          batch: line.packagingName
            ? `${format.number(line.enteredQuantity)} ${line.packagingName}`
            : quantityLabel(line.item.baseUnit, line.quantity),
          entered:
            line.unitCost === null
              ? EMPTY
              : money((line.unitCost * line.quantity) / line.enteredQuantity),
          quantity:
            line.unitCost === null
              ? EMPTY
              : money(line.unitCost * line.quantity),
        })),
        lineCount:
          order.total === null
            ? t("lineCount", { count: order.lines.length })
            : t("pdf.summary", {
                count: order.lines.length,
                total: money(order.total),
              }),
        note: order.note ? { label: t("pdf.note"), text: order.note } : null,
        signatures: [
          { label: t("pdf.orderedBy"), name: order.createdByName },
          { label: t("pdf.supplierAgreement"), name: "" },
        ],
        footer: pdf.footer(
          t("pdf.footer", { date: day(order.orderedAt ?? order.createdAt) })
        ),
      }
    },
    [t, format, quantityLabel, money, pdf]
  )

  const download = useCallback(
    async (orderId: string) => {
      setBusy(true)
      try {
        const [order, letterhead, { pdf: render }, { VoucherPdfDocument }] =
          await Promise.all([
            queryClient.fetchQuery({
              queryKey: purchaseOrderKeys.order(activeOrganizationId, orderId),
              queryFn: () => purchaseOrders.order(orderId),
            }),
            pdf.letterhead(),
            import("@react-pdf/renderer"),
            import("@/lib/vouchers/pdf/voucher-pdf-document"),
          ])
        const data = toData(order, letterhead)
        downloadBlob(
          await render(<VoucherPdfDocument data={data} />).toBlob(),
          data.fileName
        )
      } catch (error) {
        toast.error(errorMessage(error))
      } finally {
        setBusy(false)
      }
    },
    [
      queryClient,
      activeOrganizationId,
      purchaseOrders,
      pdf,
      toData,
      errorMessage,
    ]
  )

  return { download, busy }
}
