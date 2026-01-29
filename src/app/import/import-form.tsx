"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Account } from "@/app/accounts/actions"
import { Category } from "@/app/categories/actions"
import { importTransactions, ImportedRow, ImportResult } from "./actions"

type Props = {
  accounts: Account[]
  categories: Category[]
}

type ParsedData = {
  rows: ImportedRow[]
  accountNames: string[]
  categoryNames: string[]
}

function parseYnabCsv(text: string): ParsedData {
  const lines = text.trim().split("\n")
  if (lines.length < 2) {
    return { rows: [], accountNames: [], categoryNames: [] }
  }

  const header = lines[0].toLowerCase()
  const columns = header.split(",").map((col) => col.trim().replace(/"/g, ""))

  const dateIdx = columns.findIndex((c) => c === "date")
  const payeeIdx = columns.findIndex((c) => c === "payee")
  const categoryIdx = columns.findIndex((c) =>
    c === "category" || c === "category group/category"
  )
  const memoIdx = columns.findIndex((c) => c === "memo")
  const outflowIdx = columns.findIndex((c) => c === "outflow")
  const inflowIdx = columns.findIndex((c) => c === "inflow")
  const amountIdx = columns.findIndex((c) => c === "amount")
  const accountIdx = columns.findIndex((c) => c === "account")

  if (dateIdx === -1) {
    return { rows: [], accountNames: [], categoryNames: [] }
  }

  const rows: ImportedRow[] = []
  const accountSet = new Set<string>()
  const categorySet = new Set<string>()

  for (let i = 1; i < lines.length; i++) {
    const values = parseCsvLine(lines[i])
    if (values.length === 0) continue

    const date = parseDate(values[dateIdx] || "")
    if (!date) continue

    const payee = values[payeeIdx]?.trim() || null
    const category = values[categoryIdx]?.trim() || null
    const memo = values[memoIdx]?.trim() || null
    const account = values[accountIdx]?.trim() || null

    let outflow = 0
    let inflow = 0

    if (amountIdx !== -1) {
      const amount = parseAmount(values[amountIdx])
      if (amount < 0) {
        outflow = Math.abs(amount)
      } else {
        inflow = amount
      }
    } else {
      outflow = parseAmount(values[outflowIdx])
      inflow = parseAmount(values[inflowIdx])
    }

    if (account) accountSet.add(account)
    if (category) categorySet.add(category)

    rows.push({
      date,
      payee,
      category,
      memo,
      outflow,
      inflow,
      account,
    })
  }

  return {
    rows,
    accountNames: Array.from(accountSet).sort(),
    categoryNames: Array.from(categorySet).sort(),
  }
}

function parseCsvLine(line: string): string[] {
  const result: string[] = []
  let current = ""
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (char === '"') {
      inQuotes = !inQuotes
    } else if (char === "," && !inQuotes) {
      result.push(current.trim())
      current = ""
    } else {
      current += char
    }
  }
  result.push(current.trim())
  return result
}

function parseDate(value: string): string | null {
  if (!value) return null
  const cleaned = value.replace(/"/g, "").trim()

  // Try ISO format (YYYY-MM-DD)
  if (/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) {
    return cleaned
  }

  // Try US format (MM/DD/YYYY)
  const usMatch = cleaned.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
  if (usMatch) {
    const [, month, day, year] = usMatch
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`
  }

  // Try European format (DD.MM.YYYY)
  const euMatch = cleaned.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/)
  if (euMatch) {
    const [, day, month, year] = euMatch
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`
  }

  return null
}

function parseAmount(value: string | undefined): number {
  if (!value) return 0
  const cleaned = value
    .replace(/"/g, "")
    .replace(/[€$]/g, "")
    .replace(/\s/g, "")
    .replace(",", ".")
    .trim()
  const num = parseFloat(cleaned)
  return isNaN(num) ? 0 : num
}

export function ImportForm({ accounts, categories }: Props) {
  const [parsedData, setParsedData] = useState<ParsedData | null>(null)
  const [accountMapping, setAccountMapping] = useState<Record<string, string>>(
    {}
  )
  const [categoryMapping, setCategoryMapping] = useState<Record<string, string>>(
    {}
  )
  const [defaultAccountId, setDefaultAccountId] = useState<string>("")
  const [result, setResult] = useState<ImportResult | null>(null)
  const [importing, setImporting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target?.result as string
      const data = parseYnabCsv(text)
      setParsedData(data)
      setAccountMapping({})
      setCategoryMapping({})
      setResult(null)
    }
    reader.readAsText(file)
  }

  const handleImport = async () => {
    if (!parsedData) return

    setImporting(true)
    try {
      const importResult = await importTransactions(
        parsedData.rows,
        accountMapping,
        categoryMapping,
        defaultAccountId || null
      )
      setResult(importResult)
    } finally {
      setImporting(false)
    }
  }

  const handleReset = () => {
    setParsedData(null)
    setAccountMapping({})
    setCategoryMapping({})
    setDefaultAccountId("")
    setResult(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  return (
    <div className="mt-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>CSV-Datei auswählen</CardTitle>
        </CardHeader>
        <CardContent>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
          />
          <p className="text-sm text-muted-foreground mt-2">
            Unterstützt YNAB CSV-Export mit Spalten: Date, Payee, Category, Memo,
            Outflow, Inflow (oder Amount)
          </p>
        </CardContent>
      </Card>

      {parsedData && parsedData.rows.length > 0 && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>
                Vorschau ({parsedData.rows.length} Transaktionen)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="max-h-48 overflow-y-auto text-sm">
                <table className="w-full">
                  <thead>
                    <tr className="border-b text-left">
                      <th className="pb-2">Datum</th>
                      <th className="pb-2">Empfänger</th>
                      <th className="pb-2">Kategorie</th>
                      <th className="pb-2 text-right">Ausgang</th>
                      <th className="pb-2 text-right">Eingang</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsedData.rows.slice(0, 5).map((row, idx) => (
                      <tr key={idx} className="border-b border-border/50">
                        <td className="py-1">{row.date}</td>
                        <td className="py-1">{row.payee || "-"}</td>
                        <td className="py-1">{row.category || "-"}</td>
                        <td className="py-1 text-right">
                          {row.outflow > 0 ? row.outflow.toFixed(2) : "-"}
                        </td>
                        <td className="py-1 text-right">
                          {row.inflow > 0 ? row.inflow.toFixed(2) : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {parsedData.rows.length > 5 && (
                  <p className="text-muted-foreground mt-2">
                    ... und {parsedData.rows.length - 5} weitere
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Konto-Zuordnung</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {parsedData.accountNames.length > 0 ? (
                parsedData.accountNames.map((name) => (
                  <div key={name} className="flex items-center gap-4">
                    <span className="text-sm w-32 truncate" title={name}>
                      {name}
                    </span>
                    <Select
                      value={accountMapping[name] || ""}
                      onValueChange={(value) =>
                        setAccountMapping((prev) => ({
                          ...prev,
                          [name]: value,
                        }))
                      }
                    >
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Konto auswählen" />
                      </SelectTrigger>
                      <SelectContent>
                        {accounts.map((account) => (
                          <SelectItem key={account.id} value={account.id}>
                            {account.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ))
              ) : (
                <div className="space-y-2">
                  <Label>Standard-Konto für alle Transaktionen</Label>
                  <Select
                    value={defaultAccountId}
                    onValueChange={setDefaultAccountId}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Konto auswählen" />
                    </SelectTrigger>
                    <SelectContent>
                      {accounts.map((account) => (
                        <SelectItem key={account.id} value={account.id}>
                          {account.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>

          {parsedData.categoryNames.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Kategorie-Zuordnung</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Kategorien ohne Zuordnung werden ohne Kategorie importiert.
                </p>
                {parsedData.categoryNames.map((name) => (
                  <div key={name} className="flex items-center gap-4">
                    <span className="text-sm w-32 truncate" title={name}>
                      {name}
                    </span>
                    <Select
                      value={categoryMapping[name] || ""}
                      onValueChange={(value) =>
                        setCategoryMapping((prev) => ({
                          ...prev,
                          [name]: value,
                        }))
                      }
                    >
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Kategorie auswählen (optional)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">Keine Zuordnung</SelectItem>
                        {categories.map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <div className="flex gap-4">
            <Button
              onClick={handleImport}
              disabled={
                importing ||
                (parsedData.accountNames.length > 0
                  ? Object.keys(accountMapping).length === 0
                  : !defaultAccountId)
              }
            >
              {importing ? "Importiere..." : "Importieren"}
            </Button>
            <Button variant="outline" onClick={handleReset}>
              Zurücksetzen
            </Button>
          </div>
        </>
      )}

      {parsedData && parsedData.rows.length === 0 && (
        <Card>
          <CardContent className="py-6">
            <p className="text-destructive">
              Keine Transaktionen gefunden. Bitte prüfe das CSV-Format.
            </p>
          </CardContent>
        </Card>
      )}

      {result && (
        <Card>
          <CardHeader>
            <CardTitle>Import-Ergebnis</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">
              <span className="text-green-500">{result.imported}</span>{" "}
              importiert,{" "}
              <span className="text-yellow-500">{result.skipped}</span>{" "}
              übersprungen
            </p>
            {result.errors.length > 0 && (
              <ul className="mt-2 text-sm text-destructive list-disc pl-4">
                {result.errors.map((error, idx) => (
                  <li key={idx}>{error}</li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
