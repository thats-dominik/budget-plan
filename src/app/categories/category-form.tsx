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
import { createCategory, updateCategory, type Category } from "./actions"

type CategoryFormProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  editCategory?: Category | null
}

export function CategoryForm({
  open,
  onOpenChange,
  editCategory,
}: CategoryFormProps) {
  const [name, setName] = useState(editCategory?.name ?? "")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const isEditing = !!editCategory

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const formData = new FormData()
    formData.set("name", name)

    if (isEditing) {
      formData.set("id", editCategory.id)
    }

    const result = isEditing
      ? await updateCategory(formData)
      : await createCategory(formData)

    setLoading(false)

    if (result.error) {
      setError(result.error)
      return
    }

    setName("")
    onOpenChange(false)
  }

  function handleOpenChange(newOpen: boolean) {
    if (!newOpen) {
      setName("")
      setError(null)
    } else if (editCategory) {
      setName(editCategory.name)
    }
    onOpenChange(newOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Kategorie bearbeiten" : "Neue Kategorie"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Ändere den Kategorienamen."
              : "Erstelle eine neue Kategorie für deine Transaktionen."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="z.B. Lebensmittel oder Miete"
              required
            />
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
