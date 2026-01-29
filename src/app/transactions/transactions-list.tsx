"use client"

import { useState } from "react"
import { Plus, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { TransactionForm } from "./transaction-form"
import { deleteTransaction, type Transaction, type TransactionWithRelations } from "./actions"
import { type Account } from "@/app/accounts/actions"
import { type Category } from "@/app/categories/actions"

type TransactionsListProps = {
  transactions: TransactionWithRelations[]
  accounts: Account[]
  categories: Category[]
}

function formatCurrency(value: string | number): string {
  const num = typeof value === "string" ? parseFloat(value) : value
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
  }).format(num)
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date)
}

export function TransactionsList({
  transactions,
  accounts,
  categories,
}: TransactionsListProps) {
  const [formOpen, setFormOpen] = useState(false)
  const [editTransaction, setEditTransaction] = useState<Transaction | null>(null)

  async function handleDelete(id: string) {
    if (!confirm("Möchtest du diese Transaktion wirklich löschen?")) {
      return
    }
    const result = await deleteTransaction(id)
    if (result.error) {
      alert(result.error)
    }
  }

  function handleEdit(transaction: TransactionWithRelations) {
    setEditTransaction({
      id: transaction.id,
      owner_id: transaction.owner_id,
      account_id: transaction.account_id,
      category_id: transaction.category_id,
      date: transaction.date,
      payee: transaction.payee,
      inflow: transaction.inflow,
      outflow: transaction.outflow,
      note: transaction.note,
      created_at: transaction.created_at,
    })
    setFormOpen(true)
  }

  function handleFormOpenChange(open: boolean) {
    setFormOpen(open)
    if (!open) {
      setEditTransaction(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Transaktionen</h1>
        <Button size="sm" onClick={() => setFormOpen(true)}>
          <Plus className="h-4 w-4 mr-1" />
          Neue Transaktion
        </Button>
      </div>

      {transactions.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p>Noch keine Transaktionen vorhanden.</p>
          <p className="text-sm mt-1">
            Erstelle deine erste Transaktion, um zu beginnen.
          </p>
        </div>
      ) : (
        <div className="border rounded-lg divide-y">
          {transactions.map((tx) => {
            const isInflow = parseFloat(tx.inflow) > 0
            const amount = isInflow ? tx.inflow : tx.outflow

            return (
              <div
                key={tx.id}
                className="group flex items-center gap-3 py-3 px-4 hover:bg-accent/50"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium truncate">
                      {tx.payee || "Kein Empfänger"}
                    </span>
                    {tx.categories?.name && (
                      <span className="text-xs bg-accent px-2 py-0.5 rounded">
                        {tx.categories.name}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {formatDate(tx.date)} · {tx.accounts?.name || "Unbekannt"}
                    {tx.note && ` · ${tx.note}`}
                  </div>
                </div>
                <div
                  className={`text-sm font-medium ${
                    isInflow ? "text-green-500" : "text-red-500"
                  }`}
                >
                  {isInflow ? "+" : "-"}{formatCurrency(amount)}
                </div>
                <div className="opacity-0 group-hover:opacity-100 flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => handleEdit(tx)}
                  >
                    <Pencil className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => handleDelete(tx.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <TransactionForm
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        accounts={accounts}
        categories={categories}
        editTransaction={editTransaction}
      />
    </div>
  )
}
