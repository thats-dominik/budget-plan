"use server"

import { createClient } from "@/lib/supabase/server"

export type AccountBalance = {
  id: string
  name: string
  balance: number
}

export type DashboardSummary = {
  totalAssets: number
  accountBalances: AccountBalance[]
}

export type CategorySpending = {
  name: string
  spent: number
}

export async function getSpendingByCategory(): Promise<CategorySpending[]> {
  const supabase = await createClient()

  // Get current month date range
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)
  const startDate = startOfMonth.toISOString().split("T")[0]
  const endDate = endOfMonth.toISOString().split("T")[0]

  // Fetch transactions with categories for current month
  const { data: transactions, error } = await supabase
    .from("transactions")
    .select("category_id, inflow, outflow, categories(name)")
    .gte("date", startDate)
    .lte("date", endDate)

  if (error) {
    throw new Error(error.message)
  }

  // Aggregate spending by category
  const spendingMap = new Map<string, { name: string; spent: number }>()

  for (const tx of transactions ?? []) {
    if (!tx.category_id) continue

    const outflow = parseFloat(tx.outflow) || 0
    const inflow = parseFloat(tx.inflow) || 0
    const netSpent = outflow - inflow

    const categoryName = (tx.categories as unknown as { name: string })?.name || "Unbekannt"
    const current = spendingMap.get(tx.category_id) || { name: categoryName, spent: 0 }
    current.spent += netSpent
    spendingMap.set(tx.category_id, current)
  }

  // Convert to array and filter to only positive spending
  return Array.from(spendingMap.values())
    .filter((c) => c.spent > 0)
    .sort((a, b) => b.spent - a.spent)
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const supabase = await createClient()

  // Fetch all accounts
  const { data: accounts, error: accountsError } = await supabase
    .from("accounts")
    .select("id, name")
    .order("name")

  if (accountsError) {
    throw new Error(accountsError.message)
  }

  // Fetch all transactions
  const { data: transactions, error: txError } = await supabase
    .from("transactions")
    .select("account_id, inflow, outflow")

  if (txError) {
    throw new Error(txError.message)
  }

  // Calculate balance per account: inflow - outflow
  const balanceMap = new Map<string, number>()

  for (const tx of transactions ?? []) {
    const inflow = parseFloat(tx.inflow) || 0
    const outflow = parseFloat(tx.outflow) || 0
    const net = inflow - outflow
    const current = balanceMap.get(tx.account_id) || 0
    balanceMap.set(tx.account_id, current + net)
  }

  // Build account balances array
  const accountBalances: AccountBalance[] = (accounts ?? []).map((acc) => ({
    id: acc.id,
    name: acc.name,
    balance: balanceMap.get(acc.id) || 0,
  }))

  // Calculate total assets (sum of all account balances)
  const totalAssets = accountBalances.reduce((sum, acc) => sum + acc.balance, 0)

  return {
    totalAssets,
    accountBalances,
  }
}
