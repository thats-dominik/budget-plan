"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export type Account = {
  id: string
  owner_id: string
  name: string
  parent_id: string | null
  created_at: string
}

export async function getAccounts(): Promise<Account[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("accounts")
    .select("*")
    .order("name")

  if (error) {
    throw new Error(error.message)
  }

  return data ?? []
}

export async function createAccount(formData: FormData) {
  const name = formData.get("name") as string
  const parentId = formData.get("parent_id") as string | null

  if (!name?.trim()) {
    return { error: "Name ist erforderlich" }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Nicht angemeldet" }
  }

  const { error } = await supabase.from("accounts").insert({
    name: name.trim(),
    parent_id: parentId || null,
    owner_id: user.id,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/accounts")
  return { success: true }
}

export async function updateAccount(formData: FormData) {
  const id = formData.get("id") as string
  const name = formData.get("name") as string
  const parentId = formData.get("parent_id") as string | null

  if (!id) {
    return { error: "Konto nicht gefunden" }
  }

  if (!name?.trim()) {
    return { error: "Name ist erforderlich" }
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from("accounts")
    .update({
      name: name.trim(),
      parent_id: parentId || null,
    })
    .eq("id", id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/accounts")
  return { success: true }
}

export async function deleteAccount(id: string) {
  if (!id) {
    return { error: "Konto nicht gefunden" }
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from("accounts")
    .delete()
    .eq("id", id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/accounts")
  return { success: true }
}
