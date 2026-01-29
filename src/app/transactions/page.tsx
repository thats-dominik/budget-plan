import { getTransactions } from "./actions"
import { getAccounts } from "@/app/accounts/actions"
import { getCategories } from "@/app/categories/actions"
import { TransactionsList } from "./transactions-list"

export default async function TransactionsPage() {
  const [transactions, accounts, categories] = await Promise.all([
    getTransactions(),
    getAccounts(),
    getCategories(),
  ])

  return (
    <main className="min-h-screen p-4 max-w-2xl mx-auto">
      <TransactionsList
        transactions={transactions}
        accounts={accounts}
        categories={categories}
      />
    </main>
  )
}
