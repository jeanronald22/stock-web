"use client"

import { useFormatter, useLocale } from "next-intl"
import { useCallback, useMemo } from "react"

import { useWorkspace } from "@/components/workspace/workspace-context"

/**
 * Montants dans la devise de l'entreprise active (ADR-015) : « 18 000 FCFA ». Sans devise connue
 * (réponse gardée hors ligne avant son ajout), le nombre seul.
 */
export function useMoney() {
  const format = useFormatter()
  const locale = useLocale()
  const currency = useWorkspace().organization.currency
  const money = useCallback(
    (value: number) =>
      currency
        ? format.number(value, { style: "currency", currency })
        : format.number(value, { maximumFractionDigits: 2 }),
    [format, currency]
  )
  // Symbole seul, pour un champ de saisie : « FCFA ».
  const symbol = useMemo(
    () =>
      currency
        ? (new Intl.NumberFormat(locale, { style: "currency", currency })
            .formatToParts(0)
            .find((part) => part.type === "currency")?.value ?? currency)
        : "",
    [locale, currency]
  )
  return { money, symbol }
}
