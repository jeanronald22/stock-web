"use client"

import { ScanSearchIcon } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useLocale, useTranslations } from "next-intl"
import { useMemo, useState, type FormEvent } from "react"
import { toast } from "sonner"

import { EmptyState } from "@/components/catalog/empty-state"
import { ValidatedScene } from "@/components/illustrations/validated-scene"
import { useBatchLabel, useQuantityLabel } from "@/components/items/describe"
import { ItemThumb } from "@/components/items/item-thumb"
import { Button, buttonVariants } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupInput } from "@/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { PageBody, PageHeader } from "@/components/workspace/page-header"
import { useStockAccess } from "@/components/workspace/stock-access"
import { StockPermission, wholeQuantityUnits } from "@/lib/api/stock"
import { useErrorMessage } from "@/lib/api/use-error-message"
import { useHeldStock, useRecordVoucher } from "@/lib/api/voucher-queries"
import {
  InspectionDecision,
  VoucherLimits,
  VoucherType,
  type HeldStock,
  type VoucherLineInput,
} from "@/lib/api/vouchers"
import {
  formatQuantityInput,
  isNegativeQuantity,
  parseQuantity,
} from "@/lib/forms/quantity"
import { RecordRoutes, Routes } from "@/lib/routes"

/**
 * Contrôle de ce qui est mis de côté (ADR-016), dépôt par dépôt : pour chaque article, ce qui
 * revient dans le stock vendable et ce qui part au rebut. Ce qui n'est pas décidé reste de côté.
 */
export function InspectionScreen() {
  const t = useTranslations()
  const { can, covers } = useStockAccess()
  const held = useHeldStock()
  // Un contrôle se fait dans un dépôt dont on peut corriger le stock.
  const inspectable = useMemo(
    () =>
      can(StockPermission.correctStock)
        ? (held.data ?? []).filter((entry) => covers(entry.warehouse.id))
        : [],
    [held.data, can, covers]
  )
  const warehouses = useMemo(
    () =>
      [
        ...new Map(
          inspectable.map((entry) => [entry.warehouse.id, entry.warehouse])
        ).values(),
      ].sort((a, b) => a.name.localeCompare(b.name)),
    [inspectable]
  )
  const [chosen, setChosen] = useState<string | null>(null)
  const warehouseId =
    chosen && warehouses.some((warehouse) => warehouse.id === chosen)
      ? chosen
      : warehouses[0]?.id

  const header = (
    <PageHeader
      title={t("vouchers.inspection.title")}
      description={t("vouchers.inspection.description")}
      breadcrumbs={[
        { label: t("vouchers.title"), href: Routes.vouchers },
        { label: t("vouchers.inspection.title") },
      ]}
    />
  )

  if (held.isPending) {
    return (
      <PageBody>
        {header}
        <Skeleton className="mt-8 h-64 rounded-2xl" />
      </PageBody>
    )
  }
  if (!warehouseId) {
    return (
      <PageBody>
        {header}
        <EmptyState
          illustration={<ValidatedScene />}
          title={t("vouchers.inspection.empty.title")}
          description={t("vouchers.inspection.empty.description")}
          action={
            <Link
              href={Routes.stock}
              className={buttonVariants({ variant: "outline" })}
            >
              {t("nav.stock")}
            </Link>
          }
        />
      </PageBody>
    )
  }
  return (
    <PageBody>
      {header}
      {warehouses.length > 1 && (
        <Field className="mt-6 max-w-xs">
          <FieldLabel>{t("vouchers.form.warehouse")}</FieldLabel>
          <Select
            items={warehouses.map((warehouse) => ({
              value: warehouse.id,
              label: warehouse.name,
            }))}
            value={warehouseId}
            onValueChange={(value) => value && setChosen(value)}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {warehouses.map((warehouse) => (
                <SelectItem key={warehouse.id} value={warehouse.id}>
                  {warehouse.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      )}
      <InspectionForm
        key={warehouseId}
        warehouseId={warehouseId}
        entries={inspectable.filter(
          (entry) => entry.warehouse.id === warehouseId
        )}
      />
    </PageBody>
  )
}

type Decisions = { restock: string; scrap: string }

function InspectionForm({
  warehouseId,
  entries,
}: {
  warehouseId: string
  entries: HeldStock[]
}) {
  const t = useTranslations()
  const locale = useLocale()
  const router = useRouter()
  const errorMessage = useErrorMessage()
  const quantityLabel = useQuantityLabel()
  const batchLabel = useBatchLabel()
  const record = useRecordVoucher()
  const [voucherId] = useState(() => crypto.randomUUID())
  // Par défaut, tout revient en stock : le cas le plus fréquent, un retour en bon état.
  const [decisions, setDecisions] = useState<Decisions[]>(() =>
    entries.map((entry) => ({
      restock: formatQuantityInput(entry.quantity, locale),
      scrap: "",
    }))
  )
  const [note, setNote] = useState("")
  const [submitted, setSubmitted] = useState(false)

  const amountOf = (text: string) => (text.trim() ? parseQuantity(text) : 0)
  const errors = entries.map((entry, index) => {
    const { restock, scrap } = decisions[index]
    const values = [amountOf(restock), amountOf(scrap)]
    if (values.some((value) => value === null))
      return [restock, scrap].some(isNegativeQuantity)
        ? t("validation.negative")
        : t("validation.invalidNumber")
    const [kept, scrapped] = values as number[]
    if (
      wholeQuantityUnits.has(entry.item.baseUnit) &&
      (!Number.isInteger(kept) || !Number.isInteger(scrapped))
    )
      return t("validation.wholeNumber")
    if (kept + scrapped > entry.quantity)
      return t("vouchers.inspection.exceedsHeld", {
        quantity: quantityLabel(entry.item.baseUnit, entry.quantity),
      })
    return null
  })
  const lines: VoucherLineInput[] = entries.flatMap((entry, index) => {
    const kept = amountOf(decisions[index].restock) ?? 0
    const scrapped = amountOf(decisions[index].scrap) ?? 0
    const base = { itemId: entry.item.id, batch: entry.batch ?? undefined }
    return [
      ...(kept > 0
        ? [
            {
              ...base,
              quantity: kept,
              decision: InspectionDecision.restock,
            },
          ]
        : []),
      ...(scrapped > 0
        ? [
            {
              ...base,
              quantity: scrapped,
              decision: InspectionDecision.scrap,
            },
          ]
        : []),
    ]
  })

  const update = (index: number, field: keyof Decisions, value: string) =>
    setDecisions((current) =>
      current.map((entry, position) =>
        position === index ? { ...entry, [field]: value } : entry
      )
    )

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
    if (errors.some(Boolean) || lines.length === 0) return
    record.mutate(
      {
        id: voucherId,
        input: {
          type: VoucherType.inspection,
          warehouseId,
          note: note.trim() || undefined,
          lines,
        },
      },
      {
        onSuccess: (voucher) => {
          toast.success(
            t("vouchers.inspection.done", { number: voucher.number })
          )
          router.push(RecordRoutes.voucher(voucher.id))
        },
        onError: (error) => toast.error(errorMessage(error)),
      }
    )
  }

  return (
    <form onSubmit={submit} className="mt-6 max-w-3xl space-y-4" noValidate>
      <ul className="space-y-3">
        {entries.map((entry, index) => (
          <li
            key={`${entry.item.id}-${entry.batch ?? ""}`}
            className="rounded-xl border p-3"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="flex min-w-0 items-center gap-3">
                <ItemThumb imageUrl={entry.item.imageUrl} size="sm" />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">
                    {entry.item.name}
                  </span>
                  {entry.batch && (
                    <span className="block text-xs text-muted-foreground">
                      {batchLabel(entry.batch)}
                    </span>
                  )}
                </span>
              </span>
              <span className="shrink-0 text-sm text-muted-foreground">
                {t("vouchers.inspection.held", {
                  quantity: quantityLabel(entry.item.baseUnit, entry.quantity),
                })}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:max-w-md">
              {(["restock", "scrap"] as const).map((field) => (
                <label key={field} className="space-y-1.5">
                  <span className="block text-sm text-muted-foreground">
                    {t(`vouchers.inspection.${field}`)}
                  </span>
                  <InputGroup>
                    <InputGroupInput
                      inputMode="decimal"
                      placeholder="0"
                      aria-label={`${t(`vouchers.inspection.${field}`)} · ${entry.item.name}`}
                      aria-invalid={submitted && !!errors[index]}
                      className="tabular-nums"
                      value={decisions[index][field]}
                      onChange={(event) =>
                        update(index, field, event.target.value)
                      }
                    />
                  </InputGroup>
                </label>
              ))}
            </div>
            {submitted && errors[index] && (
              <FieldError
                className="mt-1.5"
                errors={[{ message: errors[index]! }]}
              />
            )}
          </li>
        ))}
      </ul>
      <Field>
        <FieldLabel htmlFor="inspection-note">
          {t("vouchers.form.note")}{" "}
          <span className="font-normal text-muted-foreground">
            ({t("common.optional")})
          </span>
        </FieldLabel>
        <Textarea
          id="inspection-note"
          maxLength={VoucherLimits.note}
          placeholder={t("vouchers.inspection.notePlaceholder")}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </Field>
      {submitted && lines.length === 0 && !errors.some(Boolean) && (
        <FieldError errors={[{ message: t("vouchers.inspection.nothing") }]} />
      )}
      <Button type="submit" disabled={record.isPending}>
        {record.isPending ? <Spinner /> : <ScanSearchIcon />}
        {t("vouchers.inspection.submit")}
      </Button>
    </form>
  )
}
