"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { useRouter } from "next/navigation"
import { useOnlineStatus } from "./use-online-status"
import { addToQueue, getQueueCount, getQueuedItems, type PendingTransaction } from "@/lib/offline-queue"
import { syncOfflineTransactions, type SyncResult } from "@/lib/offline-sync"
import { createTransaction, updateTransaction, deleteTransaction } from "@/app/transactions/actions"

export function useOfflineTransactions() {
  const router = useRouter()
  const { isOnline } = useOnlineStatus()
  const [pendingCount, setPendingCount] = useState(0)
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncError, setSyncError] = useState<string | null>(null)
  const isSyncingRef = useRef(false)

  // Load pending count on mount
  useEffect(() => {
    async function loadPendingCount() {
      try {
        const count = await getQueueCount()
        setPendingCount(count)
      } catch {
        // IndexedDB might not be available
      }
    }
    loadPendingCount()
  }, [])

  // Sync when coming back online - using ref to avoid dependency issues
  useEffect(() => {
    async function syncOnReconnect() {
      if (isOnline && pendingCount > 0 && !isSyncingRef.current) {
        isSyncingRef.current = true
        setIsSyncing(true)
        setSyncError(null)

        try {
          const result = await syncOfflineTransactions()
          const newCount = await getQueueCount()
          setPendingCount(newCount)

          if (!result.success && result.errors.length > 0) {
            setSyncError(result.errors[0])
          }

          if (result.processed > 0) {
            router.refresh()
          }
        } catch (err) {
          const errorMsg = err instanceof Error ? err.message : "Sync failed"
          setSyncError(errorMsg)
        } finally {
          setIsSyncing(false)
          isSyncingRef.current = false
        }
      }
    }
    syncOnReconnect()
  }, [isOnline, pendingCount, router])

  const sync = useCallback(async (): Promise<SyncResult> => {
    setIsSyncing(true)
    setSyncError(null)

    try {
      const result = await syncOfflineTransactions()
      const newCount = await getQueueCount()
      setPendingCount(newCount)

      if (!result.success && result.errors.length > 0) {
        setSyncError(result.errors[0])
      }

      // Refresh data after sync
      if (result.processed > 0) {
        router.refresh()
      }

      return result
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Sync failed"
      setSyncError(errorMsg)
      return { success: false, processed: 0, failed: 0, errors: [errorMsg] }
    } finally {
      setIsSyncing(false)
    }
  }, [router])

  const create = useCallback(
    async (data: {
      account_id: string
      category_id: string | null
      date: string
      payee: string | null
      inflow: number
      outflow: number
      note: string | null
    }): Promise<{ success: boolean; error?: string; offline?: boolean }> => {
      if (!isOnline) {
        // Store offline
        try {
          await addToQueue("create", data)
          const count = await getQueueCount()
          setPendingCount(count)
          return { success: true, offline: true }
        } catch (err) {
          return {
            success: false,
            error: err instanceof Error ? err.message : "Failed to save offline",
          }
        }
      }

      // Online - use server action directly
      const formData = new FormData()
      formData.set("account_id", data.account_id)
      formData.set("category_id", data.category_id ?? "")
      formData.set("date", data.date)
      formData.set("payee", data.payee ?? "")
      formData.set("inflow", String(data.inflow))
      formData.set("outflow", String(data.outflow))
      formData.set("note", data.note ?? "")

      const result = await createTransaction(formData)
      return { success: !result.error, error: result.error }
    },
    [isOnline]
  )

  const update = useCallback(
    async (data: {
      id: string
      account_id: string
      category_id: string | null
      date: string
      payee: string | null
      inflow: number
      outflow: number
      note: string | null
    }): Promise<{ success: boolean; error?: string; offline?: boolean }> => {
      if (!isOnline) {
        // Store offline
        try {
          await addToQueue("update", data)
          const count = await getQueueCount()
          setPendingCount(count)
          return { success: true, offline: true }
        } catch (err) {
          return {
            success: false,
            error: err instanceof Error ? err.message : "Failed to save offline",
          }
        }
      }

      // Online - use server action directly
      const formData = new FormData()
      formData.set("id", data.id)
      formData.set("account_id", data.account_id)
      formData.set("category_id", data.category_id ?? "")
      formData.set("date", data.date)
      formData.set("payee", data.payee ?? "")
      formData.set("inflow", String(data.inflow))
      formData.set("outflow", String(data.outflow))
      formData.set("note", data.note ?? "")

      const result = await updateTransaction(formData)
      return { success: !result.error, error: result.error }
    },
    [isOnline]
  )

  const remove = useCallback(
    async (id: string): Promise<{ success: boolean; error?: string; offline?: boolean }> => {
      if (!isOnline) {
        // Store offline
        try {
          await addToQueue("delete", { id })
          const count = await getQueueCount()
          setPendingCount(count)
          return { success: true, offline: true }
        } catch (err) {
          return {
            success: false,
            error: err instanceof Error ? err.message : "Failed to save offline",
          }
        }
      }

      // Online - use server action directly
      const result = await deleteTransaction(id)
      return { success: !result.error, error: result.error }
    },
    [isOnline]
  )

  const getPendingItems = useCallback(async (): Promise<PendingTransaction[]> => {
    try {
      return await getQueuedItems()
    } catch {
      return []
    }
  }, [])

  return {
    isOnline,
    pendingCount,
    isSyncing,
    syncError,
    sync,
    create,
    update,
    remove,
    getPendingItems,
  }
}
