"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export type Transaction = {
  id: string
  owner_id: string
  account_id: string
  category_id: string | null
  date: string
  payee: string | null
  inflow: string
  outflow: string
  note: string | null
  created_at: string
}

export type TransactionWithRelations = Transaction & {
  accounts: { name: string } | null
  categories: { name: string } | null
}

export async function getTransactions(): Promise<TransactionWithRelations[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("transactions")
    .select(`
      *,
      accounts(name),
      categories(name)
    `)
    .order("date", { ascending: false })
    .order("created_at", { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return data ?? []
}

export async function createTransaction(formData: FormData) {
  const accountId = formData.get("account_id") as string
  const categoryId = formData.get("category_id") as string | null
  const date = formData.get("date") as string
  const payee = formData.get("payee") as string | null
  const inflow = formData.get("inflow") as string
  const outflow = formData.get("outflow") as string
  const note = formData.get("note") as string | null

  if (!accountId) {
    return { error: "Konto ist erforderlich" }
  }

  if (!date) {
    return { error: "Datum ist erforderlich" }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Nicht angemeldet" }
  }

  const { error } = await supabase.from("transactions").insert({
    owner_id: user.id,
    account_id: accountId,
    category_id: categoryId || null,
    date,
    payee: payee?.trim() || null,
    inflow: parseFloat(inflow) || 0,
    outflow: parseFloat(outflow) || 0,
    note: note?.trim() || null,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/transactions")
  return { success: true }
}

export async function updateTransaction(formData: FormData) {
  const id = formData.get("id") as string
  const accountId = formData.get("account_id") as string
  const categoryId = formData.get("category_id") as string | null
  const date = formData.get("date") as string
  const payee = formData.get("payee") as string | null
  const inflow = formData.get("inflow") as string
  const outflow = formData.get("outflow") as string
  const note = formData.get("note") as string | null

  if (!id) {
    return { error: "Transaktion nicht gefunden" }
  }

  if (!accountId) {
    return { error: "Konto ist erforderlich" }
  }

  if (!date) {
    return { error: "Datum ist erforderlich" }
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from("transactions")
    .update({
      account_id: accountId,
      category_id: categoryId || null,
      date,
      payee: payee?.trim() || null,
      inflow: parseFloat(inflow) || 0,
      outflow: parseFloat(outflow) || 0,
      note: note?.trim() || null,
    })
    .eq("id", id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/transactions")
  return { success: true }
}

export async function deleteTransaction(id: string) {
  if (!id) {
    return { error: "Transaktion nicht gefunden" }
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/transactions")
  return { success: true }
}
