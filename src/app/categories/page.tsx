import { getCategories } from "./actions"
import { CategoriesList } from "./categories-list"

export default async function CategoriesPage() {
  const categories = await getCategories()

  return (
    <main className="min-h-screen p-4 max-w-2xl mx-auto">
      <CategoriesList categories={categories} />
    </main>
  )
}
