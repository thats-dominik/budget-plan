"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { createAccount, updateAccount, type Account } from "./actions"

type AccountFormProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  accounts: Account[]
  editAccount?: Account | null
}

export function AccountForm({
  open,
  onOpenChange,
  accounts,
  editAccount,
}: AccountFormProps) {
  const [name, setName] = useState(editAccount?.name ?? "")
  const [parentId, setParentId] = useState<string>(editAccount?.parent_id ?? "")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const isEditing = !!editAccount

  // Filter out the account being edited and its descendants from parent options
  const getDescendantIds = (accountId: string): Set<string> => {
    const descendants = new Set<string>([accountId])
    let changed = true
    while (changed) {
      changed = false
      accounts.forEach((acc) => {
        if (acc.parent_id && descendants.has(acc.parent_id) && !descendants.has(acc.id)) {
          descendants.add(acc.id)
          changed = true
        }
      })
    }
    return descendants
  }

  const excludedIds = editAccount ? getDescendantIds(editAccount.id) : new Set<string>()
  const availableParents = accounts.filter((acc) => !excludedIds.has(acc.id))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const formData = new FormData()
    formData.set("name", name)
    formData.set("parent_id", parentId === "none" ? "" : parentId)

    if (isEditing) {
      formData.set("id", editAccount.id)
    }

    const result = isEditing
      ? await updateAccount(formData)
      : await createAccount(formData)

    setLoading(false)

    if (result.error) {
      setError(result.error)
      return
    }

    setName("")
    setParentId("")
    onOpenChange(false)
  }

  function handleOpenChange(newOpen: boolean) {
    if (!newOpen) {
      setName("")
      setParentId("")
      setError(null)
    } else if (editAccount) {
      setName(editAccount.name)
      setParentId(editAccount.parent_id ?? "")
    }
    onOpenChange(newOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Konto bearbeiten" : "Neues Konto"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Ändere die Kontodaten."
              : "Erstelle ein neues Konto oder einen Ordner."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="z.B. Girokonto oder Bankkonten"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="parent">Übergeordnetes Konto (optional)</Label>
            <Select value={parentId || "none"} onValueChange={setParentId}>
              <SelectTrigger id="parent">
                <SelectValue placeholder="Kein übergeordnetes Konto" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Kein übergeordnetes Konto</SelectItem>
                {availableParents.map((acc) => (
                  <SelectItem key={acc.id} value={acc.id}>
                    {acc.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="submit" disabled={loading}>
              {loading
                ? "Wird gespeichert..."
                : isEditing
                ? "Speichern"
                : "Erstellen"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
