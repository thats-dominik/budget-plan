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
import { createTransaction, updateTransaction, type Transaction } from "./actions"
import { type Account } from "@/app/accounts/actions"
import { type Category } from "@/app/categories/actions"

type TransactionFormProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  accounts: Account[]
  categories: Category[]
  editTransaction?: Transaction | null
}

export function TransactionForm({
  open,
  onOpenChange,
  accounts,
  categories,
  editTransaction,
}: TransactionFormProps) {
  const today = new Date().toISOString().split("T")[0]

  const [accountId, setAccountId] = useState(editTransaction?.account_id ?? "")
  const [categoryId, setCategoryId] = useState(editTransaction?.category_id ?? "")
  const [date, setDate] = useState(editTransaction?.date ?? today)
  const [payee, setPayee] = useState(editTransaction?.payee ?? "")
  const [inflow, setInflow] = useState(
    editTransaction ? (parseFloat(editTransaction.inflow) > 0 ? editTransaction.inflow : "") : ""
  )
  const [outflow, setOutflow] = useState(
    editTransaction ? (parseFloat(editTransaction.outflow) > 0 ? editTransaction.outflow : "") : ""
  )
  const [note, setNote] = useState(editTransaction?.note ?? "")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const isEditing = !!editTransaction

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const formData = new FormData()
    formData.set("account_id", accountId)
    formData.set("category_id", categoryId === "none" ? "" : categoryId)
    formData.set("date", date)
    formData.set("payee", payee)
    formData.set("inflow", inflow || "0")
    formData.set("outflow", outflow || "0")
    formData.set("note", note)

    if (isEditing) {
      formData.set("id", editTransaction.id)
    }

    const result = isEditing
      ? await updateTransaction(formData)
      : await createTransaction(formData)

    setLoading(false)

    if (result.error) {
      setError(result.error)
      return
    }

    resetForm()
    onOpenChange(false)
  }

  function resetForm() {
    setAccountId("")
    setCategoryId("")
    setDate(today)
    setPayee("")
    setInflow("")
    setOutflow("")
    setNote("")
    setError(null)
  }

  function handleOpenChange(newOpen: boolean) {
    if (!newOpen) {
      resetForm()
    } else if (editTransaction) {
      setAccountId(editTransaction.account_id)
      setCategoryId(editTransaction.category_id ?? "")
      setDate(editTransaction.date)
      setPayee(editTransaction.payee ?? "")
      setInflow(parseFloat(editTransaction.inflow) > 0 ? editTransaction.inflow : "")
      setOutflow(parseFloat(editTransaction.outflow) > 0 ? editTransaction.outflow : "")
      setNote(editTransaction.note ?? "")
    }
    onOpenChange(newOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Transaktion bearbeiten" : "Neue Transaktion"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Ändere die Transaktionsdaten."
              : "Erstelle eine neue Transaktion."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="date">Datum</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="account">Konto</Label>
            <Select value={accountId} onValueChange={setAccountId} required>
              <SelectTrigger id="account">
                <SelectValue placeholder="Konto auswählen" />
              </SelectTrigger>
              <SelectContent>
                {accounts.map((acc) => (
                  <SelectItem key={acc.id} value={acc.id}>
                    {acc.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="payee">Empfänger/Zahler</Label>
            <Input
              id="payee"
              value={payee}
              onChange={(e) => setPayee(e.target.value)}
              placeholder="z.B. Supermarkt, Arbeitgeber"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Kategorie (optional)</Label>
            <Select value={categoryId || "none"} onValueChange={setCategoryId}>
              <SelectTrigger id="category">
                <SelectValue placeholder="Keine Kategorie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Keine Kategorie</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="inflow">Eingang (€)</Label>
              <Input
                id="inflow"
                type="number"
                step="0.01"
                min="0"
                value={inflow}
                onChange={(e) => setInflow(e.target.value)}
                placeholder="0,00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="outflow">Ausgang (€)</Label>
              <Input
                id="outflow"
                type="number"
                step="0.01"
                min="0"
                value={outflow}
                onChange={(e) => setOutflow(e.target.value)}
                placeholder="0,00"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="note">Notiz (optional)</Label>
            <Input
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optionale Notiz"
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
