import { getAccounts } from "@/app/accounts/actions"
import { getCategories } from "@/app/categories/actions"
import { ImportForm } from "./import-form"

export default async function ImportPage() {
  const [accounts, categories] = await Promise.all([
    getAccounts(),
    getCategories(),
  ])

  return (
    <main className="min-h-screen p-4">
      <h1 className="text-2xl font-bold">CSV Import (YNAB)</h1>
      <p className="text-muted-foreground mt-2">
        Importiere Transaktionen aus einer YNAB CSV-Datei
      </p>
      <ImportForm accounts={accounts} categories={categories} />
    </main>
  )
}
