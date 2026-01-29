/**
 * Offline queue for storing pending transactions using IndexedDB.
 * Implements a simple queue that stores transactions when offline
 * and syncs them when back online using "last write wins" strategy.
 */

const DB_NAME = "budget-planner-offline"
const DB_VERSION = 1
const STORE_NAME = "pending-transactions"

export type PendingTransaction = {
  id: string // Temporary local ID
  action: "create" | "update" | "delete"
  data: {
    id?: string // Server ID (for update/delete)
    account_id?: string
    category_id?: string | null
    date?: string
    payee?: string | null
    inflow?: number
    outflow?: number
    note?: string | null
  }
  timestamp: number
}

let dbPromise: Promise<IDBDatabase> | null = null

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" })
      }
    }
  })

  return dbPromise
}

export async function addToQueue(
  action: PendingTransaction["action"],
  data: PendingTransaction["data"]
): Promise<string> {
  const db = await openDB()
  const id = `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

  const pending: PendingTransaction = {
    id,
    action,
    data,
    timestamp: Date.now(),
  }

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite")
    const store = tx.objectStore(STORE_NAME)
    const request = store.add(pending)

    request.onsuccess = () => resolve(id)
    request.onerror = () => reject(request.error)
  })
}

export async function getQueuedItems(): Promise<PendingTransaction[]> {
  const db = await openDB()

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly")
    const store = tx.objectStore(STORE_NAME)
    const request = store.getAll()

    request.onsuccess = () => {
      const items = request.result as PendingTransaction[]
      // Sort by timestamp for "last write wins" - oldest first
      items.sort((a, b) => a.timestamp - b.timestamp)
      resolve(items)
    }
    request.onerror = () => reject(request.error)
  })
}

export async function removeFromQueue(id: string): Promise<void> {
  const db = await openDB()

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite")
    const store = tx.objectStore(STORE_NAME)
    const request = store.delete(id)

    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}

export async function clearQueue(): Promise<void> {
  const db = await openDB()

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite")
    const store = tx.objectStore(STORE_NAME)
    const request = store.clear()

    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}

export async function getQueueCount(): Promise<number> {
  const db = await openDB()

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly")
    const store = tx.objectStore(STORE_NAME)
    const request = store.count()

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}
