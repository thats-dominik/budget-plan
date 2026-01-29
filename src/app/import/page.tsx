import Link from "next/link"
import { getAccounts } from "@/app/accounts/actions"
import { getCategories } from "@/app/categories/actions"
import { ImportForm } from "./import-form"

export default async function ImportPage() {
  const [accounts, categories] = await Promise.all([
    getAccounts(),
    getCategories(),
  ])

  return (
    <main className="min-h-screen p-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">CSV Import (YNAB)</h1>
        <Link
          href="/"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          Zurück
        </Link>
      </div>
      <p className="text-muted-foreground">
        Importiere Transaktionen aus einer YNAB CSV-Datei
      </p>
      <ImportForm accounts={accounts} categories={categories} />
    </main>
  )
}
