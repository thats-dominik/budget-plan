import Link from "next/link"
import { getDashboardSummary, getSpendingByCategory } from "./actions"
import { SpendingChart } from "./spending-chart"
import { ArrowLeftRight, PiggyBank, Wallet } from "lucide-react"

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
  }).format(amount)
}

export default async function DashboardPage() {
  const [summary, spendingByCategory] = await Promise.all([
    getDashboardSummary(),
    getSpendingByCategory(),
  ])

  return (
    <main className="min-h-screen p-4 max-w-5xl mx-auto pb-20 md:pb-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
      </div>

      {/* Total Assets Card - Full width prominent display */}
      <div className="rounded-lg border bg-card p-6 mb-6">
        <p className="text-sm text-muted-foreground">Gesamtvermögen</p>
        <p className={`text-3xl md:text-4xl font-bold mt-1 ${summary.totalAssets >= 0 ? "text-green-500" : "text-red-500"}`}>
          {formatCurrency(summary.totalAssets)}
        </p>
      </div>

      {/* Quick Actions - Grid on desktop */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <Link
          href="/transactions"
          className="flex flex-col items-center justify-center gap-2 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
        >
          <ArrowLeftRight className="h-6 w-6 text-muted-foreground" />
          <span className="text-sm font-medium">Transaktionen</span>
        </Link>
        <Link
          href="/budgets"
          className="flex flex-col items-center justify-center gap-2 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
        >
          <PiggyBank className="h-6 w-6 text-muted-foreground" />
          <span className="text-sm font-medium">Budgets</span>
        </Link>
        <Link
          href="/accounts"
          className="flex flex-col items-center justify-center gap-2 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
        >
          <Wallet className="h-6 w-6 text-muted-foreground" />
          <span className="text-sm font-medium">Konten</span>
        </Link>
      </div>

      {/* Main content grid - 2 columns on desktop */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Spending Chart */}
        <div className="rounded-lg border bg-card">
          <div className="p-4 border-b">
            <h2 className="font-semibold">Ausgaben diesen Monat</h2>
          </div>
          <div className="p-4">
            <SpendingChart data={spendingByCategory} />
          </div>
        </div>

        {/* Account Balances */}
        <div className="rounded-lg border bg-card">
          <div className="p-4 border-b">
            <h2 className="font-semibold">Kontostände</h2>
          </div>
          {summary.accountBalances.length === 0 ? (
            <div className="p-4 text-muted-foreground text-sm">
              Keine Konten vorhanden
            </div>
          ) : (
            <ul className="divide-y">
              {summary.accountBalances.map((account) => (
                <li key={account.id} className="flex justify-between items-center p-4">
                  <span className="text-sm">{account.name}</span>
                  <span className={`text-sm font-medium ${account.balance >= 0 ? "text-green-500" : "text-red-500"}`}>
                    {formatCurrency(account.balance)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  )
}
