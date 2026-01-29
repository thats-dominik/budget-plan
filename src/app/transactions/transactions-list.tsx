"use client"

import { useState } from "react"
import Link from "next/link"
import { Plus, Pencil, Trash2, WifiOff, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { TransactionForm } from "./transaction-form"
import { type Transaction, type TransactionWithRelations } from "./actions"
import { type Account } from "@/app/accounts/actions"
import { type Category } from "@/app/categories/actions"
import { useOfflineTransactions } from "@/hooks/use-offline-transactions"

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
  const { isOnline, pendingCount, isSyncing, sync, remove } = useOfflineTransactions()

  async function handleDelete(id: string) {
    if (!confirm("Möchtest du diese Transaktion wirklich löschen?")) {
      return
    }
    const result = await remove(id)
    if (result.error) {
      alert(result.error)
    } else if (result.offline) {
      alert("Transaktion wird gelöscht, sobald du wieder online bist.")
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

  async function handleSync() {
    const result = await sync()
    if (result.processed > 0) {
      alert(`${result.processed} Transaktion(en) synchronisiert.`)
    }
    if (result.failed > 0) {
      alert(`${result.failed} Transaktion(en) konnten nicht synchronisiert werden.`)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Transaktionen</h1>
        <Link
          href="/"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          Zurück
        </Link>
      </div>
      <div className="flex justify-end">
        <Button size="sm" onClick={() => setFormOpen(true)}>
          <Plus className="h-4 w-4 mr-1" />
          Neue Transaktion
        </Button>
      </div>

      {/* Offline status banner */}
      {(!isOnline || pendingCount > 0) && (
        <div
          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm ${
            isOnline ? "bg-yellow-900/30 text-yellow-200" : "bg-red-900/30 text-red-200"
          }`}
        >
          <div className="flex items-center gap-2">
            <WifiOff className="h-4 w-4" />
            {!isOnline ? (
              <span>Offline - Änderungen werden lokal gespeichert</span>
            ) : (
              <span>{pendingCount} ausstehende Änderung(en)</span>
            )}
          </div>
          {isOnline && pendingCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSync}
              disabled={isSyncing}
              className="h-7 px-2"
            >
              <RefreshCw className={`h-4 w-4 ${isSyncing ? "animate-spin" : ""}`} />
            </Button>
          )}
        </div>
      )}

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
