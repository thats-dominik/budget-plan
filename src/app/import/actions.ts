"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export type ImportedRow = {
  date: string
  payee: string | null
  category: string | null
  memo: string | null
  outflow: number
  inflow: number
  account: string | null
}

export type ImportResult = {
  success: boolean
  imported: number
  skipped: number
  errors: string[]
}

export async function importTransactions(
  rows: ImportedRow[],
  accountMapping: Record<string, string>,
  categoryMapping: Record<string, string>,
  defaultAccountId: string | null
): Promise<ImportResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { success: false, imported: 0, skipped: 0, errors: ["Nicht angemeldet"] }
  }

  let imported = 0
  let skipped = 0
  const errors: string[] = []

  for (const row of rows) {
    const accountId = row.account
      ? accountMapping[row.account]
      : defaultAccountId

    if (!accountId) {
      errors.push(`Zeile übersprungen: Kein Konto für "${row.account || 'leer'}"`)
      skipped++
      continue
    }

    const categoryId = row.category
      ? categoryMapping[row.category] || null
      : null

    const { error } = await supabase.from("transactions").insert({
      owner_id: user.id,
      account_id: accountId,
      category_id: categoryId,
      date: row.date,
      payee: row.payee || null,
      inflow: row.inflow || 0,
      outflow: row.outflow || 0,
      note: row.memo || null,
    })

    if (error) {
      errors.push(`Fehler bei Import: ${error.message}`)
      skipped++
    } else {
      imported++
    }
  }

  revalidatePath("/transactions")
  revalidatePath("/import")

  return {
    success: errors.length === 0,
    imported,
    skipped,
    errors: errors.slice(0, 10),
  }
}
