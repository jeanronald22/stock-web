/** Espace fine insécable (U+202F) : séparateur des milliers en français (« 75 000 »). */
const NARROW_NO_BREAK_SPACE = / /g
/** Espace insécable (U+00A0), présente dans la police des PDF. */
const NO_BREAK_SPACE = " "

/**
 * Textes prêts pour un PDF : la police embarquée (sous-ensemble d'Inter) n'a pas l'espace fine des
 * nombres, qui disparaîtrait (« 75000 FCFA ») ; elle devient une espace insécable, sans coupure.
 * Parcourt chaînes, tableaux et objets simples ; le reste (logo, nombres) passe tel quel.
 */
export function forPdf<T>(value: T): T {
  if (typeof value === "string")
    return value.replace(NARROW_NO_BREAK_SPACE, NO_BREAK_SPACE) as T
  if (Array.isArray(value)) return value.map(forPdf) as T
  if (value && typeof value === "object" && value.constructor === Object)
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, forPdf(entry)])
    ) as T
  return value
}
