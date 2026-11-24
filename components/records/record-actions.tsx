"use client"

import {
  ArchiveIcon,
  ArchiveRestoreIcon,
  EllipsisVerticalIcon,
  PencilIcon,
  type LucideIcon,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { useState } from "react"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

/** Une action du menu : aller quelque part (un bon prérempli, un inventaire…). */
export type RecordAction = { icon: LucideIcon; label: string; href: string }

/** Archivage depuis le menu : confirmé avant d'archiver, immédiat pour restaurer. */
export type RecordArchive = {
  archived: boolean
  labels: {
    action: string
    title: string
    description: string
    restore: string
  }
  onArchive: () => void
  onRestore: () => void
}

/**
 * Actions d'une fiche, les mêmes partout : le geste du quotidien en évidence quand il y en a un (une
 * réception dans ce dépôt), sinon « Modifier » ; le reste dans « Autres actions » (bons préremplis,
 * puis archiver ou restaurer). Un seul bouton plein par écran.
 */
export function RecordActions({
  primary,
  editHref,
  actions,
  archive,
}: {
  /** Le geste le plus fréquent depuis cette fiche ; « Modifier » passe alors en second. */
  primary?: RecordAction
  editHref?: string
  actions: RecordAction[]
  archive?: RecordArchive
}) {
  const t = useTranslations("records")
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const hasMenu = actions.length > 0 || !!archive

  return (
    <>
      {primary && (
        <Link href={primary.href} className={buttonVariants()}>
          <primary.icon />
          {primary.label}
        </Link>
      )}
      {editHref && (
        <Link
          href={editHref}
          className={buttonVariants({
            variant: primary ? "outline" : "default",
          })}
        >
          <PencilIcon />
          {t("edit")}
        </Link>
      )}
      {hasMenu && (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="outline" size="icon" aria-label={t("more")} />
            }
          >
            <EllipsisVerticalIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            {actions.map((action) => (
              <DropdownMenuItem
                key={action.href}
                onClick={() => router.push(action.href)}
              >
                <action.icon />
                {action.label}
              </DropdownMenuItem>
            ))}
            {actions.length > 0 && archive && <DropdownMenuSeparator />}
            {archive &&
              (archive.archived ? (
                <DropdownMenuItem onClick={archive.onRestore}>
                  <ArchiveRestoreIcon />
                  {archive.labels.restore}
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setConfirming(true)}
                >
                  <ArchiveIcon />
                  {archive.labels.action}
                </DropdownMenuItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      {archive && (
        <AlertDialog open={confirming} onOpenChange={setConfirming}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{archive.labels.title}</AlertDialogTitle>
              <AlertDialogDescription>
                {archive.labels.description}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
              <AlertDialogCancel
                variant="destructive"
                onClick={archive.onArchive}
              >
                {archive.labels.action}
              </AlertDialogCancel>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </>
  )
}
