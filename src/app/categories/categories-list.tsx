"use client"

import { useState } from "react"
import Link from "next/link"
import { Plus, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CategoryForm } from "./category-form"
import { deleteCategory, type Category } from "./actions"

type CategoriesListProps = {
  categories: Category[]
}

export function CategoriesList({ categories }: CategoriesListProps) {
  const [formOpen, setFormOpen] = useState(false)
  const [editCategory, setEditCategory] = useState<Category | null>(null)

  async function handleDelete(id: string) {
    if (!confirm("Möchtest du diese Kategorie wirklich löschen?")) {
      return
    }
    const result = await deleteCategory(id)
    if (result.error) {
      alert(result.error)
    }
  }

  function handleEdit(category: Category) {
    setEditCategory(category)
    setFormOpen(true)
  }

  function handleFormOpenChange(open: boolean) {
    setFormOpen(open)
    if (!open) {
      setEditCategory(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Kategorien</h1>
        <Link
          href="/"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          Zurück
        </Link>
      </div>
      <div className="flex justify-end">
        <Button size="sm" onClick={() => setFormOpen(true)}>
          <Plus className="h-4 w-4 mr-1" />
          Neue Kategorie
        </Button>
      </div>

      {categories.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p>Noch keine Kategorien vorhanden.</p>
          <p className="text-sm mt-1">
            Erstelle deine erste Kategorie, um Transaktionen zu organisieren.
          </p>
        </div>
      ) : (
        <div className="border rounded-lg divide-y">
          {categories.map((category) => (
            <div
              key={category.id}
              className="group flex items-center gap-2 py-3 px-4"
            >
              <span className="flex-1 text-sm">{category.name}</span>
              <div className="opacity-0 group-hover:opacity-100 flex gap-1">
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => handleEdit(category)}
                >
                  <Pencil className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => handleDelete(category.id)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <CategoryForm
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        editCategory={editCategory}
      />
    </div>
  )
}
