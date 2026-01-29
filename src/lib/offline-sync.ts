"use client"

import { getQueuedItems, removeFromQueue, type PendingTransaction } from "./offline-queue"
import { createTransaction, updateTransaction, deleteTransaction } from "@/app/transactions/actions"

export type SyncResult = {
  success: boolean
  processed: number
  failed: number
  errors: string[]
}

/**
 * Syncs all pending transactions from the offline queue to the server.
 * Uses "last write wins" strategy - transactions are processed in timestamp order.
 */
export async function syncOfflineTransactions(): Promise<SyncResult> {
  const result: SyncResult = {
    success: true,
    processed: 0,
    failed: 0,
    errors: [],
  }

  try {
    const items = await getQueuedItems()

    for (const item of items) {
      try {
        const success = await processQueueItem(item)
        if (success) {
          await removeFromQueue(item.id)
          result.processed++
        } else {
          result.failed++
          result.success = false
        }
      } catch (err) {
        result.failed++
        result.success = false
        result.errors.push(
          `Failed to sync ${item.action}: ${err instanceof Error ? err.message : "Unknown error"}`
        )
      }
    }
  } catch (err) {
    result.success = false
    result.errors.push(
      `Failed to read queue: ${err instanceof Error ? err.message : "Unknown error"}`
    )
  }

  return result
}

async function processQueueItem(item: PendingTransaction): Promise<boolean> {
  const formData = new FormData()

  switch (item.action) {
    case "create": {
      if (item.data.account_id) formData.set("account_id", item.data.account_id)
      if (item.data.category_id) formData.set("category_id", item.data.category_id)
      if (item.data.date) formData.set("date", item.data.date)
      if (item.data.payee) formData.set("payee", item.data.payee)
      formData.set("inflow", String(item.data.inflow ?? 0))
      formData.set("outflow", String(item.data.outflow ?? 0))
      if (item.data.note) formData.set("note", item.data.note)

      const createResult = await createTransaction(formData)
      return !createResult.error
    }

    case "update": {
      if (!item.data.id) return false
      formData.set("id", item.data.id)
      if (item.data.account_id) formData.set("account_id", item.data.account_id)
      if (item.data.category_id) formData.set("category_id", item.data.category_id)
      if (item.data.date) formData.set("date", item.data.date)
      if (item.data.payee) formData.set("payee", item.data.payee)
      formData.set("inflow", String(item.data.inflow ?? 0))
      formData.set("outflow", String(item.data.outflow ?? 0))
      if (item.data.note) formData.set("note", item.data.note)

      const updateResult = await updateTransaction(formData)
      return !updateResult.error
    }

    case "delete": {
      if (!item.data.id) return false
      const deleteResult = await deleteTransaction(item.data.id)
      return !deleteResult.error
    }

    default:
      return false
  }
}
