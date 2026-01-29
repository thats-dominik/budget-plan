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
