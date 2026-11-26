import { cn } from "@/lib/utils"

import { type FamilyProduct, PRODUCT_STATUS_LABELS, type ProductStatus } from "../_content/deck-content"
import { PRODUCT_SUBTLE_TONES, PRODUCT_TONES } from "./product-mark"

const PRODUCTS_PER_SHELF = 3

const tapeTones: Record<ProductStatus, string> = {
  available: "bg-emerald-900/40",
  next: "bg-primary/25",
  later: "bg-foreground/10",
}

function Carton({ product }: { product: FamilyProduct }) {
  const subtle = PRODUCT_SUBTLE_TONES[product.status]
  return (
    <li className={cn("relative flex min-h-[168px] flex-col rounded-[12px] border-2 p-5 pt-6", PRODUCT_TONES[product.status])}>
      <span className={cn("absolute top-0 left-1/2 h-3 w-1/4 -translate-x-1/2 rounded-b-sm", tapeTones[product.status])} aria-hidden />
      <span className={cn("text-[14px]", subtle)}>Kreskala</span>
      <span className="text-[26px] leading-tight font-semibold tracking-[-0.015em]">{product.name}</span>
      <p className={cn("mt-2 text-[16px] leading-snug text-pretty", product.status === "available" ? "text-emerald-50/90" : "text-muted-foreground")}>
        {product.text}
      </p>
      <span className={cn("mt-auto pt-3 text-[14px] font-medium", product.status === "available" && subtle)}>
        {PRODUCT_STATUS_LABELS[product.status]}
      </span>
    </li>
  )
}

/**
 * La famille comme une étagère de dépôt : les produits sont les cartons, posés sur la plateforme
 * commune (compte, entreprise vérifiée, facture). L'étage du bas porte ce qui existe et ce qui
 * vient ensuite.
 */
export function FamilyShelf({ products, platform }: { products: FamilyProduct[]; platform: string[] }) {
  const shelves: FamilyProduct[][] = []
  for (let start = 0; start < products.length; start += PRODUCTS_PER_SHELF) {
    shelves.push(products.slice(start, start + PRODUCTS_PER_SHELF))
  }
  return (
    <figure aria-label="La famille de logiciels Kreskala, posée sur une plateforme commune">
      <div className="relative px-7">
        <span className="absolute inset-y-0 left-0 w-3 rounded-t-full bg-emerald-950 dark:bg-emerald-800" aria-hidden />
        <span className="absolute inset-y-0 right-0 w-3 rounded-t-full bg-emerald-950 dark:bg-emerald-800" aria-hidden />
        {shelves.toReversed().map((shelf) => (
          <div key={shelf[0]?.name} className="pt-6">
            <ul className="grid grid-cols-3 gap-5">
              {shelf.map((product) => (
                <Carton key={product.name} product={product} />
              ))}
            </ul>
            <span className="-mx-7 mt-4 block h-2.5 rounded-full bg-emerald-950 dark:bg-emerald-800" aria-hidden />
          </div>
        ))}
      </div>
      <figcaption className="rounded-[14px] bg-emerald-950 px-6 py-5 text-white">
        <span className="text-[17px] font-semibold">La plateforme Kreskala</span>
        <ul className="mt-2 grid grid-cols-3 gap-x-8 text-[16px] text-emerald-100/85">
          {platform.map((promise) => (
            <li key={promise}>{promise}</li>
          ))}
        </ul>
      </figcaption>
    </figure>
  )
}
