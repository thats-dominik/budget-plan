import { getBudgetsForPeriod, getCategorySpendingForPeriod } from "./actions"
import { getCategories } from "@/app/categories/actions"
import { BudgetsList } from "./budgets-list"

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

type Props = {
  searchParams: Promise<{ start?: string; end?: string }>
}

export default async function BudgetsPage({ searchParams }: Props) {
  const params = await searchParams

  // Default to current month if no period specified
  const defaultPeriod = getMonthPeriod(new Date())
  const periodStart = params.start ?? defaultPeriod.start
  const periodEnd = params.end ?? defaultPeriod.end

  const [budgets, categories, spending] = await Promise.all([
    getBudgetsForPeriod(periodStart, periodEnd),
    getCategories(),
    getCategorySpendingForPeriod(periodStart, periodEnd),
  ])

  return (
    <main className="min-h-screen p-4 max-w-2xl mx-auto">
      <BudgetsList
        budgets={budgets}
        categories={categories}
        spending={spending}
        periodStart={periodStart}
        periodEnd={periodEnd}
      />
    </main>
  )
}
