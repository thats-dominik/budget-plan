import { getAccounts } from "./actions"
import { AccountsList } from "./accounts-list"

export default async function AccountsPage() {
  const accounts = await getAccounts()

  return (
    <main className="min-h-screen p-4 max-w-2xl mx-auto">
      <AccountsList accounts={accounts} />
    </main>
  )
}
