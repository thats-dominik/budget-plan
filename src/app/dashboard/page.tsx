import Link from "next/link"
import { getDashboardSummary, getSpendingByCategory } from "./actions"
import { SpendingChart } from "./spending-chart"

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
    <main className="min-h-screen p-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <Link
          href="/"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          Zurück
        </Link>
      </div>

      {/* Total Assets Card */}
      <div className="rounded-lg border bg-card p-6 mb-6">
        <p className="text-sm text-muted-foreground">Gesamtvermögen</p>
        <p className={`text-3xl font-bold mt-1 ${summary.totalAssets >= 0 ? "text-green-500" : "text-red-500"}`}>
          {formatCurrency(summary.totalAssets)}
        </p>
      </div>

      {/* Spending Chart */}
      <div className="rounded-lg border bg-card mb-6">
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
    </main>
  )
}
