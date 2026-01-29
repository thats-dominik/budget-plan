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
import { upsertBudget } from "./actions"
import { type Category } from "@/app/categories/actions"

type BudgetFormProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  categories: Category[]
  periodStart: string
  periodEnd: string
}

export function BudgetForm({
  open,
  onOpenChange,
  categories,
  periodStart,
  periodEnd,
}: BudgetFormProps) {
  const [categoryId, setCategoryId] = useState("")
  const [targetAmount, setTargetAmount] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const formData = new FormData()
    formData.set("category_id", categoryId)
    formData.set("period_start", periodStart)
    formData.set("period_end", periodEnd)
    formData.set("target_amount", targetAmount)

    const result = await upsertBudget(formData)

    setLoading(false)

    if (result.error) {
      setError(result.error)
      return
    }

    setCategoryId("")
    setTargetAmount("")
    onOpenChange(false)
  }

  function handleOpenChange(newOpen: boolean) {
    if (!newOpen) {
      setCategoryId("")
      setTargetAmount("")
      setError(null)
    }
    onOpenChange(newOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Budget hinzufügen</DialogTitle>
          <DialogDescription>
            Lege ein Budgetziel für eine Kategorie fest.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="category">Kategorie</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger id="category">
                <SelectValue placeholder="Kategorie wählen" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="target_amount">Zielbudget (€)</Label>
            <Input
              id="target_amount"
              type="number"
              step="0.01"
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              placeholder="z.B. 500.00"
              required
            />
            <p className="text-xs text-muted-foreground">
              Negative Beträge sind erlaubt.
            </p>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="submit" disabled={loading || !categoryId}>
              {loading ? "Wird gespeichert..." : "Hinzufügen"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
