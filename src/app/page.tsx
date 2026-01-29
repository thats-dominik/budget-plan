import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen p-4 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold">Budget Planner</h1>
      <p className="text-muted-foreground mt-2">Personal budget and wealth planner</p>
      <nav className="mt-6 flex flex-col gap-2">
        <Link
          href="/dashboard"
          className="text-primary underline-offset-4 hover:underline"
        >
          Dashboard
        </Link>
        <Link
          href="/accounts"
          className="text-primary underline-offset-4 hover:underline"
        >
          Konten verwalten
        </Link>
        <Link
          href="/categories"
          className="text-primary underline-offset-4 hover:underline"
        >
          Kategorien verwalten
        </Link>
        <Link
          href="/transactions"
          className="text-primary underline-offset-4 hover:underline"
        >
          Transaktionen verwalten
        </Link>
        <Link
          href="/budgets"
          className="text-primary underline-offset-4 hover:underline"
        >
          Budgets verwalten
        </Link>
        <Link
          href="/import"
          className="text-primary underline-offset-4 hover:underline"
        >
          CSV Import (YNAB)
        </Link>
      </nav>
    </main>
  );
}
