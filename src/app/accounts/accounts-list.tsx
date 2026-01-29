"use client"

import { useState } from "react"
import Link from "next/link"
import { ChevronRight, ChevronDown, Plus, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { AccountForm } from "./account-form"
import { deleteAccount, type Account } from "./actions"

type AccountsListProps = {
  accounts: Account[]
}

type AccountNode = Account & {
  children: AccountNode[]
}

function buildTree(accounts: Account[]): AccountNode[] {
  const accountMap = new Map<string, AccountNode>()
  const roots: AccountNode[] = []

  // Create nodes with children arrays
  accounts.forEach((acc) => {
    accountMap.set(acc.id, { ...acc, children: [] })
  })

  // Build tree structure
  accounts.forEach((acc) => {
    const node = accountMap.get(acc.id)!
    if (acc.parent_id && accountMap.has(acc.parent_id)) {
      accountMap.get(acc.parent_id)!.children.push(node)
    } else {
      roots.push(node)
    }
  })

  // Sort children by name
  const sortChildren = (nodes: AccountNode[]) => {
    nodes.sort((a, b) => a.name.localeCompare(b.name))
    nodes.forEach((n) => sortChildren(n.children))
  }
  sortChildren(roots)

  return roots
}

function AccountTreeItem({
  node,
  accounts,
  level,
  onEdit,
  onDelete,
}: {
  node: AccountNode
  accounts: Account[]
  level: number
  onEdit: (account: Account) => void
  onDelete: (id: string) => void
}) {
  const [expanded, setExpanded] = useState(true)
  const hasChildren = node.children.length > 0

  return (
    <div>
      <div
        className="group flex items-center gap-1 py-2 px-2 rounded-md hover:bg-accent/50"
        style={{ paddingLeft: `${level * 20 + 8}px` }}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="p-0.5 hover:bg-accent rounded"
          >
            {expanded ? (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )}
          </button>
        ) : (
          <span className="w-5" />
        )}
        <span className="flex-1 text-sm">{node.name}</span>
        <div className="opacity-0 group-hover:opacity-100 flex gap-1">
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => onEdit(node)}
          >
            <Pencil className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => onDelete(node.id)}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>
      {hasChildren && expanded && (
        <div>
          {node.children.map((child) => (
            <AccountTreeItem
              key={child.id}
              node={child}
              accounts={accounts}
              level={level + 1}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export function AccountsList({ accounts }: AccountsListProps) {
  const [formOpen, setFormOpen] = useState(false)
  const [editAccount, setEditAccount] = useState<Account | null>(null)

  const tree = buildTree(accounts)

  async function handleDelete(id: string) {
    if (!confirm("Möchtest du dieses Konto wirklich löschen?")) {
      return
    }
    const result = await deleteAccount(id)
    if (result.error) {
      alert(result.error)
    }
  }

  function handleEdit(account: Account) {
    setEditAccount(account)
    setFormOpen(true)
  }

  function handleFormOpenChange(open: boolean) {
    setFormOpen(open)
    if (!open) {
      setEditAccount(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Konten</h1>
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
          Neues Konto
        </Button>
      </div>

      {accounts.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p>Noch keine Konten vorhanden.</p>
          <p className="text-sm mt-1">
            Erstelle dein erstes Konto, um zu beginnen.
          </p>
        </div>
      ) : (
        <div className="border rounded-lg">
          {tree.map((node) => (
            <AccountTreeItem
              key={node.id}
              node={node}
              accounts={accounts}
              level={0}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <AccountForm
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        accounts={accounts}
        editAccount={editAccount}
      />
    </div>
  )
}
