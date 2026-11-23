"use client"

import { SendIcon, SparklesIcon, WarehouseIcon, XIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useLocale, useTranslations } from "next-intl"
import { useState, type FormEvent } from "react"
import { toast } from "sonner"

import { ItemThumb } from "@/components/items/item-thumb"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { ItemPicker } from "@/components/vouchers/item-picker"
import { SupplierField } from "@/components/vouchers/supplier-field"
import { PageBody, PageHeader } from "@/components/workspace/page-header"
import { useStockAccess } from "@/components/workspace/stock-access"
import {
  usePurchaseOrderAction,
  usePurchaseSuggestions,
  useSavePurchaseOrder,
} from "@/lib/api/purchase-order-queries"
import type {
  PurchaseOrder,
  PurchaseOrderInput,
} from "@/lib/api/purchase-orders"
import {
  CatalogStatus,
  defaultPackaging,
  EntryDirection,
  StockPermission,
  wholeQuantityUnits,
  type Item,
} from "@/lib/api/stock"
import { useWarehouses } from "@/lib/api/stock-queries"
import { useErrorMessage } from "@/lib/api/use-error-message"
import { VoucherLimits } from "@/lib/api/vouchers"
import { formatQuantityInput, parseQuantity } from "@/lib/forms/quantity"
import { useMoney } from "@/lib/money/use-money"
import { RecordRoutes, Routes } from "@/lib/routes"

/** Unité de base : « » ; sinon le nom d'un conditionnement de l'article. */
const BASE_UNIT = ""

type FormLine = {
  key: string
  item: Item
  quantity: string
  unit: string
  /** Prix d'une unité saisie, vide si non convenu. */
  unitCost: string
}

function lineFor(item: Item): FormLine {
  return {
    key: crypto.randomUUID(),
    item,
    quantity: "",
    unit:
      defaultPackaging(item.packagings, EntryDirection.receipt)?.name ??
      BASE_UNIT,
    unitCost: "",
  }
}

/** Facteur d'une unité : 12 pour un carton de 12 pièces, 1 pour l'unité de base. */
function factorOf(item: Item, unit: string): number {
  return (
    item.packagings.find((packaging) => packaging.name === unit)?.quantity ?? 1
  )
}

/**
 * Bon de commande en brouillon (ADR-017), créé ou modifié : fournisseur, dépôt de livraison, date
 * attendue, articles en quantité et prix d'achat. « Enregistrer et commander » le passe aussitôt.
 */
export function PurchaseOrderForm({ order }: { order?: PurchaseOrder }) {
  const t = useTranslations()
  const locale = useLocale()
  const router = useRouter()
  const errorMessage = useErrorMessage()
  const { money, symbol } = useMoney()
  const { can, covers } = useStockAccess()
  const warehouses = useWarehouses(CatalogStatus.active, { fresh: true })
  const save = useSavePurchaseOrder()
  const action = usePurchaseOrderAction()
  const [id] = useState(() => order?.id ?? crypto.randomUUID())
  const [supplier, setSupplier] = useState(order?.supplier ?? null)
  const [warehouseId, setWarehouseId] = useState(order?.warehouse.id ?? "")
  const [expectedOn, setExpectedOn] = useState(order?.expectedOn ?? "")
  const [note, setNote] = useState(order?.note ?? "")
  const [lines, setLines] = useState<FormLine[]>(
    () =>
      order?.lines.map((line) => ({
        key: crypto.randomUUID(),
        item: line.item,
        quantity: formatQuantityInput(line.enteredQuantity, locale),
        unit: line.packagingName ?? BASE_UNIT,
        unitCost:
          line.unitCost === null
            ? ""
            : formatQuantityInput(
                (line.unitCost * line.quantity) / line.enteredQuantity,
                locale
              ),
      })) ?? []
  )
  const [submitted, setSubmitted] = useState(false)
  // Articles au seuil dans le dépôt, ceux du fournisseur s'il est choisi : proposés en un geste.
  const suggestions = usePurchaseSuggestions(
    warehouseId || undefined,
    supplier?.id
  )
  const suggested = (suggestions.data ?? []).filter(
    (suggestion) => !lines.some((line) => line.item.id === suggestion.item.id)
  )
  const addSuggestions = () =>
    setLines((current) => [
      ...current,
      ...suggested.map((suggestion) => {
        const unit = suggestion.packagingName ?? BASE_UNIT
        return {
          key: crypto.randomUUID(),
          item: suggestion.item,
          quantity: formatQuantityInput(suggestion.enteredQuantity, locale),
          unit,
          unitCost:
            suggestion.lastPurchaseCost === null
              ? ""
              : formatQuantityInput(
                  suggestion.lastPurchaseCost * factorOf(suggestion.item, unit),
                  locale
                ),
        }
      }),
    ])
  const choices = (warehouses.data ?? []).filter(
    (warehouse) => can(StockPermission.managePurchases) && covers(warehouse.id)
  )

  const lineErrors = lines.map((line) => {
    const quantity = parseQuantity(line.quantity)
    if (quantity === null || quantity <= 0) return t("validation.positive")
    if (
      wholeQuantityUnits.has(line.item.baseUnit) &&
      !Number.isInteger(quantity * factorOf(line.item, line.unit))
    )
      return t("validation.wholeNumber")
    if (line.unitCost.trim() && parseQuantity(line.unitCost) === null)
      return t("validation.invalidNumber")
    return null
  })
  const errors = {
    supplier: supplier ? null : t("validation.required"),
    warehouse: warehouseId ? null : t("validation.required"),
    lines: lines.length > 0 ? null : t("purchaseOrders.form.linesRequired"),
  }
  const valid =
    !Object.values(errors).some(Boolean) && !lineErrors.some(Boolean)
  const total = lines.reduce((sum, line) => {
    const quantity = parseQuantity(line.quantity)
    const cost = line.unitCost.trim() ? parseQuantity(line.unitCost) : null
    return quantity !== null && cost !== null ? sum + quantity * cost : sum
  }, 0)

  const update = (key: string, change: Partial<FormLine>) =>
    setLines((current) =>
      current.map((line) => (line.key === key ? { ...line, ...change } : line))
    )

  const input = (): PurchaseOrderInput => ({
    supplierId: supplier!.id,
    warehouseId,
    expectedOn: expectedOn || undefined,
    note: note.trim() || undefined,
    lines: lines.map((line) => ({
      itemId: line.item.id,
      quantity: parseQuantity(line.quantity) ?? 0,
      packagingName: line.unit === BASE_UNIT ? undefined : line.unit,
      unitCost: line.unitCost.trim()
        ? (parseQuantity(line.unitCost) ?? undefined)
        : undefined,
    })),
  })

  const submit = (place: boolean) => async (event?: FormEvent) => {
    event?.preventDefault()
    setSubmitted(true)
    if (!valid) return
    try {
      const saved = await save.mutateAsync({
        id,
        version: order?.version,
        input: input(),
      })
      if (place) await action.mutateAsync({ id: saved.id, action: "place" })
      toast.success(
        t(place ? "purchaseOrders.form.placed" : "purchaseOrders.form.saved", {
          number: saved.number,
        })
      )
      router.push(RecordRoutes.purchaseOrder(saved.id))
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }
  const pending = save.isPending || action.isPending

  return (
    <PageBody>
      <PageHeader
        title={order ? order.number : t("purchaseOrders.form.newTitle")}
        description={t("purchaseOrders.form.description")}
        breadcrumbs={[
          { label: t("purchaseOrders.title"), href: Routes.purchaseOrders },
          {
            label: order ? order.number : t("purchaseOrders.form.newTitle"),
          },
        ]}
      />
      <form
        onSubmit={submit(false)}
        noValidate
        className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start"
      >
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={submitted && !!errors.supplier}>
              <FieldLabel>{t("purchaseOrders.form.supplier")}</FieldLabel>
              <SupplierField value={supplier} onChange={setSupplier} />
              {submitted && (
                <FieldError
                  errors={[{ message: errors.supplier ?? undefined }]}
                />
              )}
            </Field>
            <Field data-invalid={submitted && !!errors.warehouse}>
              <FieldLabel htmlFor="po-warehouse">
                {t("purchaseOrders.form.warehouse")}
              </FieldLabel>
              <Select
                items={choices.map((warehouse) => ({
                  value: warehouse.id,
                  label: warehouse.name,
                }))}
                value={warehouseId || null}
                onValueChange={(value) => setWarehouseId(value ?? "")}
              >
                <SelectTrigger id="po-warehouse" className="w-full">
                  <WarehouseIcon
                    className="size-4 text-muted-foreground"
                    aria-hidden
                  />
                  <SelectValue
                    placeholder={t("vouchers.form.chooseWarehouse")}
                  />
                </SelectTrigger>
                <SelectContent>
                  {choices.map((warehouse) => (
                    <SelectItem key={warehouse.id} value={warehouse.id}>
                      {warehouse.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {submitted && (
                <FieldError
                  errors={[{ message: errors.warehouse ?? undefined }]}
                />
              )}
            </Field>
          </div>

          {suggested.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-primary/30 bg-primary/5 p-3">
              <SparklesIcon className="size-5 text-primary" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  {t("purchaseOrders.suggestions.title", {
                    count: suggested.length,
                  })}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("purchaseOrders.suggestions.hint")}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addSuggestions}
              >
                {t("purchaseOrders.suggestions.add")}
              </Button>
            </div>
          )}
          <ItemPicker
            supplier={supplier}
            excludedIds={new Set(lines.map((line) => line.item.id))}
            onPick={(item) =>
              setLines((current) => [...current, lineFor(item)])
            }
          />
          <p
            className="text-sm font-medium text-muted-foreground"
            aria-live="polite"
          >
            {t("vouchers.form.addedLines", { count: lines.length })}
          </p>
          <ul className="space-y-3">
            {lines.map((line, index) => {
              const units = [
                {
                  value: BASE_UNIT,
                  label: t(`units.${line.item.baseUnit}.label`),
                },
                ...line.item.packagings.map((packaging) => ({
                  value: packaging.name,
                  label: packaging.name,
                })),
              ]
              const unitLabel =
                units.find((unit) => unit.value === line.unit)?.label ??
                units[0].label
              const quantity = parseQuantity(line.quantity)
              const cost = line.unitCost.trim()
                ? parseQuantity(line.unitCost)
                : null
              return (
                <li key={line.key} className="rounded-xl border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-3">
                      <ItemThumb imageUrl={line.item.imageUrl} size="sm" />
                      <span className="truncate font-semibold">
                        {line.item.name}
                      </span>
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="text-muted-foreground"
                      aria-label={`${t("vouchers.form.remove")} · ${line.item.name}`}
                      onClick={() =>
                        setLines((current) =>
                          current.filter((entry) => entry.key !== line.key)
                        )
                      }
                    >
                      <XIcon />
                    </Button>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-[7rem_minmax(0,1fr)_minmax(0,1fr)]">
                    <InputGroup>
                      <InputGroupInput
                        inputMode="decimal"
                        placeholder={t("vouchers.form.quantity")}
                        aria-label={`${t("vouchers.form.quantity")} · ${line.item.name}`}
                        aria-invalid={submitted && !!lineErrors[index]}
                        value={line.quantity}
                        onChange={(event) =>
                          update(line.key, { quantity: event.target.value })
                        }
                      />
                    </InputGroup>
                    <Select
                      items={units}
                      value={line.unit}
                      onValueChange={(value) => {
                        const next = value ?? BASE_UNIT
                        const previous = parseQuantity(line.unitCost)
                        // Le prix suit l'unité : 1 500 la pièce devient 18 000 le carton de 12.
                        update(line.key, {
                          unit: next,
                          unitCost:
                            line.unitCost.trim() && previous !== null
                              ? String(
                                  Math.round(
                                    (previous /
                                      factorOf(line.item, line.unit)) *
                                      factorOf(line.item, next) *
                                      100
                                  ) / 100
                                )
                              : line.unitCost,
                        })
                      }}
                    >
                      <SelectTrigger
                        className="w-full"
                        aria-label={`${t("vouchers.form.unit")} · ${line.item.name}`}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {units.map((unit) => (
                          <SelectItem key={unit.value} value={unit.value}>
                            {unit.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <InputGroup className="col-span-2 sm:col-span-1">
                      <InputGroupInput
                        inputMode="decimal"
                        placeholder={t("vouchers.form.unitCostOptional")}
                        aria-label={`${t("vouchers.form.unitCost")} · ${line.item.name}`}
                        className="tabular-nums"
                        value={line.unitCost}
                        onChange={(event) =>
                          update(line.key, { unitCost: event.target.value })
                        }
                      />
                      {symbol && (
                        <InputGroupAddon align="inline-end">
                          <InputGroupText>
                            {t("vouchers.form.unitCostPer", {
                              currency: symbol,
                              unit: unitLabel,
                            })}
                          </InputGroupText>
                        </InputGroupAddon>
                      )}
                    </InputGroup>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-4 text-sm">
                    {submitted && lineErrors[index] && (
                      <FieldError errors={[{ message: lineErrors[index]! }]} />
                    )}
                    {quantity !== null && cost !== null && quantity > 0 && (
                      <span className="text-muted-foreground tabular-nums">
                        {t("vouchers.form.lineTotal", {
                          amount: money(quantity * cost),
                        })}
                      </span>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
          {submitted && errors.lines && (
            <FieldError errors={[{ message: errors.lines }]} />
          )}
        </div>

        <aside className="space-y-5 rounded-2xl border p-5 lg:sticky lg:top-20">
          <Field>
            <FieldLabel htmlFor="po-expected">
              {t("purchaseOrders.form.expectedOn")}{" "}
              <span className="font-normal text-muted-foreground">
                ({t("common.optional")})
              </span>
            </FieldLabel>
            <Input
              id="po-expected"
              type="date"
              value={expectedOn}
              onChange={(event) => setExpectedOn(event.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="po-note">
              {t("vouchers.form.note")}{" "}
              <span className="font-normal text-muted-foreground">
                ({t("common.optional")})
              </span>
            </FieldLabel>
            <Textarea
              id="po-note"
              maxLength={VoucherLimits.note}
              placeholder={t("purchaseOrders.form.notePlaceholder")}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </Field>
          {total > 0 && (
            <div className="flex items-baseline justify-between border-t pt-4">
              <span className="text-sm text-muted-foreground">
                {t("purchaseOrders.form.total")}
              </span>
              <span className="num font-semibold">{money(total)}</span>
            </div>
          )}
          <div className="space-y-2">
            <Button
              type="button"
              className="w-full"
              disabled={pending}
              onClick={() => void submit(true)()}
            >
              {pending ? <Spinner /> : <SendIcon />}
              {t("purchaseOrders.form.saveAndPlace")}
            </Button>
            <Button
              type="submit"
              variant="outline"
              className="w-full"
              disabled={pending}
            >
              {t("purchaseOrders.form.saveDraft")}
            </Button>
          </div>
        </aside>
      </form>
    </PageBody>
  )
}
