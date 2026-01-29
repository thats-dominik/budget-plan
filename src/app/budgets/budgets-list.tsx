"use client"

import { useState } from "react"
import Link from "next/link"
import { Plus, Trash2, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { BudgetForm } from "./budget-form"
import { deleteBudget, type BudgetWithCategory, type CategorySpending } from "./actions"
import { type Category } from "@/app/categories/actions"

type BudgetsListProps = {
  budgets: BudgetWithCategory[]
  categories: Category[]
  spending: CategorySpending[]
  periodStart: string
  periodEnd: string
}

function formatMonth(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00")
  return date.toLocaleDateString("de-DE", { month: "long", year: "numeric" })
}

function getMonthPeriod(date: Date): { start: string; end: string } {
  const year = date.getFullYear()
  const month = date.getMonth()
  const start = new Date(year, month, 1)
  const end = new Date(year, month + 1, 0)
  return {
    start: start.toISOString().split("T")[0],
    end: end.toISOString().split("T")[0],
  }
}

function formatAmount(amount: number): string {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
  }).format(amount)
}

export function BudgetsList({
  budgets,
  categories,
  spending,
  periodStart,
  periodEnd,
}: BudgetsListProps) {
  const [formOpen, setFormOpen] = useState(false)

  // Create a map of category spending for quick lookup
  const spendingMap = new Map<string, CategorySpending>()
  for (const s of spending) {
    spendingMap.set(s.category_id, s)
  }

  async function handleDelete(id: string) {
    if (!confirm("Möchtest du dieses Budget wirklich löschen?")) {
      return
    }
    const result = await deleteBudget(id)
    if (result.error) {
      alert(result.error)
    }
  }

  function navigateToPeriod(offset: number) {
    const currentDate = new Date(periodStart + "T00:00:00")
    currentDate.setMonth(currentDate.getMonth() + offset)
    const newPeriod = getMonthPeriod(currentDate)
    window.location.href = `/budgets?start=${newPeriod.start}&end=${newPeriod.end}`
  }

  // Get categories that don't have a budget yet for this period
  const budgetedCategoryIds = new Set(budgets.map((b) => b.category_id))
  const availableCategories = categories.filter(
    (c) => !budgetedCategoryIds.has(c.id)
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Budgets</h1>
        <Link
          href="/"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          Zurück
        </Link>
      </div>

      {/* Period selector */}
      <div className="flex items-center justify-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigateToPeriod(-1)}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-lg font-medium min-w-[180px] text-center">
          {formatMonth(periodStart)}
        </span>
        <Button variant="ghost" size="icon" onClick={() => navigateToPeriod(1)}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Add budget button */}
      <div className="flex justify-end">
        <Button
          size="sm"
          onClick={() => setFormOpen(true)}
          disabled={availableCategories.length === 0}
        >
          <Plus className="h-4 w-4 mr-1" />
          Budget hinzufügen
        </Button>
      </div>

      {/* Period Summary */}
      {budgets.length > 0 && (
        <div className="border rounded-lg p-4 bg-muted/30">
          <h2 className="text-sm font-medium text-muted-foreground mb-3">
            Übersicht
          </h2>
          {(() => {
            const totalBudgeted = budgets.reduce(
              (sum, b) => sum + b.target_amount,
              0
            )
            const totalSpent = budgets.reduce((sum, b) => {
              const categorySpending = spendingMap.get(b.category_id)
              return sum + (categorySpending?.net_spending ?? 0)
            }, 0)
            const totalRemaining = totalBudgeted - totalSpent
            const isOverall = totalRemaining < 0

            return (
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-xs text-muted-foreground">Geplant</p>
                  <p className="text-lg font-semibold">
                    {formatAmount(totalBudgeted)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Ausgegeben</p>
                  <p className="text-lg font-semibold">
                    {formatAmount(totalSpent)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">
                    {isOverall ? "Überschritten" : "Verfügbar"}
                  </p>
                  <p
                    className={`text-lg font-semibold ${
                      isOverall ? "text-red-500" : "text-green-500"
                    }`}
                  >
                    {formatAmount(Math.abs(totalRemaining))}
                  </p>
                </div>
              </div>
            )
          })()}
        </div>
      )}

      {budgets.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p>Keine Budgets für diesen Monat.</p>
          <p className="text-sm mt-1">
            Füge ein Budget hinzu, um deine Ausgaben zu planen.
          </p>
        </div>
      ) : (
        <div className="border rounded-lg divide-y">
          {budgets.map((budget) => {
            const categorySpending = spendingMap.get(budget.category_id)
            const spent = categorySpending?.net_spending ?? 0
            const target = budget.target_amount
            const remaining = target - spent
            const isOver = remaining < 0
            const isUnder = remaining > 0

            return (
              <div
                key={budget.id}
                className="group py-3 px-4"
              >
                <div className="flex items-center gap-2">
                  <span className="flex-1 text-sm font-medium">
                    {budget.categories?.name ?? "Kategorie gelöscht"}
                  </span>
                  <div className="opacity-0 group-hover:opacity-100 flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => handleDelete(budget.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-1 text-sm">
                  <span className="text-muted-foreground">
                    {formatAmount(spent)} / {formatAmount(target)}
                  </span>
                  <span
                    className={
                      isOver
                        ? "text-red-500 font-medium"
                        : isUnder
                          ? "text-green-500"
                          : "text-muted-foreground"
                    }
                  >
                    {isOver
                      ? `${formatAmount(Math.abs(remaining))} über`
                      : isUnder
                        ? `${formatAmount(remaining)} übrig`
                        : "Genau im Budget"}
                  </span>
                </div>
                {/* Progress bar */}
                <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isOver ? "bg-red-500" : "bg-primary"
                    }`}
                    style={{
                      width: `${Math.min(100, target > 0 ? (spent / target) * 100 : spent > 0 ? 100 : 0)}%`,
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}

      <BudgetForm
        open={formOpen}
        onOpenChange={setFormOpen}
        categories={availableCategories}
        periodStart={periodStart}
        periodEnd={periodEnd}
      />
    </div>
  )
}
