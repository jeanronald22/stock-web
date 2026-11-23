"use client"

import { useWorkspace } from "@/components/workspace/workspace-context"

/** Fonctionnalités ouvertes entreprise par entreprise (stock-api, Feature). */
export const Feature = {
  /** Bons de commande fournisseur (ADR-017). */
  purchaseOrders: "PURCHASE_ORDERS",
} as const
export type Feature = (typeof Feature)[keyof typeof Feature]

/** La fonctionnalité est-elle ouverte à l'entreprise active ? */
export function useFeature(feature: Feature): boolean {
  return useWorkspace().organization.features?.includes(feature) ?? false
}
