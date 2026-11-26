import { cn } from "@/lib/utils"

import { type FamilyProduct, PRODUCT_STATUS_LABELS, type ProductStatus } from "../_content/deck-content"

const PRODUCTS_PER_SHELF = 3

const cartonTones: Record<ProductStatus, string> = {
  available: "border-primary bg-primary text-primary-foreground",
  next: "border-primary bg-background text-foreground",
  later: "border-dashed border-foreground/25 bg-background text-muted-foreground",
}

const tapeTones: Record<ProductStatus, string> = {
  available: "bg-emerald-900/40",
  next: "bg-primary/25",
  later: "bg-foreground/10",
}

/** Un produit, dessiné comme un carton du symbole Kreskala : plein s'il existe, en contour sinon. */
function Carton({ product }: { product: FamilyProduct }) {
  return (
    <li className={cn("relative flex min-h-36 flex-col rounded-[10px] border-2 p-4 pt-5", cartonTones[product.status])}>
      <span className={cn("absolute top-0 left-1/2 h-2.5 w-1/4 -translate-x-1/2 rounded-b-sm", tapeTones[product.status])} aria-hidden />
      <span className={cn("text-xs", product.status === "available" ? "text-emerald-100" : "text-muted-foreground")}>
        Kreskala
      </span>
      <span className="text-xl font-semibold tracking-[-0.015em]">{product.name}</span>
      <p className={cn("mt-1.5 text-sm text-pretty", product.status === "available" ? "text-emerald-50/90" : "text-muted-foreground")}>
        {product.text}
      </p>
      <span className={cn("mt-auto pt-3 text-xs font-medium", product.status === "available" ? "text-emerald-100" : "")}>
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
      <div className="relative px-4 sm:px-6">
        <span className="absolute inset-y-0 left-0 w-2.5 rounded-t-full bg-emerald-950 dark:bg-emerald-800" aria-hidden />
        <span className="absolute inset-y-0 right-0 w-2.5 rounded-t-full bg-emerald-950 dark:bg-emerald-800" aria-hidden />
        {shelves.toReversed().map((shelf) => (
          <div key={shelf[0]?.name} className="pt-5">
            <ul className="grid gap-3 sm:grid-cols-3 sm:gap-4">
              {shelf.map((product) => (
                <Carton key={product.name} product={product} />
              ))}
            </ul>
            <span className="-mx-4 mt-3 block h-2 rounded-full bg-emerald-950 sm:-mx-6 dark:bg-emerald-800" aria-hidden />
          </div>
        ))}
      </div>
      <figcaption className="rounded-[14px] bg-emerald-950 px-5 py-4 text-white">
        <span className="text-sm font-semibold">La plateforme Kreskala</span>
        <ul className="mt-2 grid gap-x-8 gap-y-1 text-sm text-emerald-100/85 md:grid-cols-3">
          {platform.map((promise) => (
            <li key={promise}>{promise}</li>
          ))}
        </ul>
      </figcaption>
    </figure>
  )
}
