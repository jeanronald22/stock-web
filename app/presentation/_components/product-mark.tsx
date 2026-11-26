import { cn } from "@/lib/utils"

import { PRODUCT_STATUS_LABELS, type ProductName, type ProductStatus, productStatus } from "../_content/deck-content"

/**
 * Un produit se dessine comme un carton du symbole Kreskala : plein s'il existe, en contour s'il
 * vient ensuite, en pointillé plus tard. Même code partout : étagère, cycle, plateforme.
 */
export const PRODUCT_TONES: Record<ProductStatus, string> = {
  available: "border-primary bg-primary text-primary-foreground",
  next: "border-primary bg-background text-foreground",
  later: "border-dashed border-foreground/25 bg-background text-muted-foreground",
}

/** Teinte des petits textes posés sur un produit (« Kreskala », son état). */
export const PRODUCT_SUBTLE_TONES: Record<ProductStatus, string> = {
  available: "text-emerald-100",
  next: "text-muted-foreground",
  later: "text-muted-foreground",
}

/** Étiquette d'un produit de la famille, avec son état. */
export function ProductChip({ name, className }: { name: ProductName; className?: string }) {
  const status = productStatus(name)
  return (
    <span className={cn("inline-flex flex-col rounded-[10px] border-2 px-3.5 py-2", PRODUCT_TONES[status], className)}>
      <span className="text-[18px] leading-tight font-semibold">{name}</span>
      <span className={cn("text-[14px] leading-tight", PRODUCT_SUBTLE_TONES[status])}>{PRODUCT_STATUS_LABELS[status]}</span>
    </span>
  )
}
