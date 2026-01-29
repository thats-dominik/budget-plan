"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export type Budget = {
  id: string
  owner_id: string
  category_id: string
  period_start: string
  period_end: string
  target_amount: number
  created_at: string
}

export type BudgetWithCategory = Budget & {
  categories: { name: string } | null
}

export async function getBudgetsForPeriod(
  periodStart: string,
  periodEnd: string
): Promise<BudgetWithCategory[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("budgets")
    .select("*, categories(name)")
    .eq("period_start", periodStart)
    .eq("period_end", periodEnd)
    .order("created_at")

  if (error) {
    throw new Error(error.message)
  }

  return data ?? []
}

export async function upsertBudget(formData: FormData) {
  const categoryId = formData.get("category_id") as string
  const periodStart = formData.get("period_start") as string
  const periodEnd = formData.get("period_end") as string
  const targetAmountStr = formData.get("target_amount") as string

  if (!categoryId) {
    return { error: "Kategorie ist erforderlich" }
  }

  if (!periodStart || !periodEnd) {
    return { error: "Zeitraum ist erforderlich" }
  }

  const targetAmount = parseFloat(targetAmountStr)
  if (isNaN(targetAmount)) {
    return { error: "Betrag ist ungültig" }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Nicht angemeldet" }
  }

  // Check if budget already exists for this category and period
  const { data: existing } = await supabase
    .from("budgets")
    .select("id")
    .eq("owner_id", user.id)
    .eq("category_id", categoryId)
    .eq("period_start", periodStart)
    .eq("period_end", periodEnd)
    .single()

  if (existing) {
    // Update existing budget
    const { error } = await supabase
      .from("budgets")
      .update({ target_amount: targetAmount })
      .eq("id", existing.id)

    if (error) {
      return { error: error.message }
    }
  } else {
    // Insert new budget
    const { error } = await supabase.from("budgets").insert({
      owner_id: user.id,
      category_id: categoryId,
      period_start: periodStart,
      period_end: periodEnd,
      target_amount: targetAmount,
    })

    if (error) {
      return { error: error.message }
    }
  }

  revalidatePath("/budgets")
  return { success: true }
}

export type CategorySpending = {
  category_id: string
  category_name: string
  total_inflow: number
  total_outflow: number
  net_spending: number
}

export async function getCategorySpendingForPeriod(
  periodStart: string,
  periodEnd: string
): Promise<CategorySpending[]> {
  const supabase = await createClient()

  // Get all transactions for the period with their categories
  const { data: transactions, error } = await supabase
    .from("transactions")
    .select("category_id, inflow, outflow, categories(name)")
    .gte("date", periodStart)
    .lte("date", periodEnd)
    .not("category_id", "is", null)

  if (error) {
    throw new Error(error.message)
  }

  // Aggregate by category
  const spendingMap = new Map<
    string,
    { name: string; inflow: number; outflow: number }
  >()

  for (const tx of transactions ?? []) {
    if (!tx.category_id) continue
    // Supabase returns single relation as object, not array (cast via unknown due to type inference)
    const categories = tx.categories as unknown as { name: string } | null
    const categoryName = categories?.name ?? "Unbekannt"
    const existing = spendingMap.get(tx.category_id)
    if (existing) {
      existing.inflow += parseFloat(String(tx.inflow)) || 0
      existing.outflow += parseFloat(String(tx.outflow)) || 0
    } else {
      spendingMap.set(tx.category_id, {
        name: categoryName,
        inflow: parseFloat(String(tx.inflow)) || 0,
        outflow: parseFloat(String(tx.outflow)) || 0,
      })
    }
  }

  const result: CategorySpending[] = []
  for (const [categoryId, data] of spendingMap) {
    result.push({
      category_id: categoryId,
      category_name: data.name,
      total_inflow: data.inflow,
      total_outflow: data.outflow,
      net_spending: data.outflow - data.inflow, // Positive = spent, negative = gained
    })
  }

  return result
}

export async function deleteBudget(id: string) {
  if (!id) {
    return { error: "Budget nicht gefunden" }
  }

  const supabase = await createClient()

  const { error } = await supabase.from("budgets").delete().eq("id", id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/budgets")
  return { success: true }
}
