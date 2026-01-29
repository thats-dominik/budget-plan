"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export type Category = {
  id: string
  owner_id: string
  name: string
  created_at: string
}

export async function getCategories(): Promise<Category[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("name")

  if (error) {
    throw new Error(error.message)
  }

  return data ?? []
}

export async function createCategory(formData: FormData) {
  const name = formData.get("name") as string

  if (!name?.trim()) {
    return { error: "Name ist erforderlich" }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Nicht angemeldet" }
  }

  const { error } = await supabase.from("categories").insert({
    name: name.trim(),
    owner_id: user.id,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/categories")
  return { success: true }
}

export async function updateCategory(formData: FormData) {
  const id = formData.get("id") as string
  const name = formData.get("name") as string

  if (!id) {
    return { error: "Kategorie nicht gefunden" }
  }

  if (!name?.trim()) {
    return { error: "Name ist erforderlich" }
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from("categories")
    .update({
      name: name.trim(),
    })
    .eq("id", id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/categories")
  return { success: true }
}

export async function deleteCategory(id: string) {
  if (!id) {
    return { error: "Kategorie nicht gefunden" }
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/categories")
  return { success: true }
}
