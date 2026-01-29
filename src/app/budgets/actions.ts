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
