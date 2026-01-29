"use client"

import { useCallback, useSyncExternalStore } from "react"

function subscribe(callback: () => void) {
  window.addEventListener("online", callback)
  window.addEventListener("offline", callback)
  return () => {
    window.removeEventListener("online", callback)
    window.removeEventListener("offline", callback)
  }
}

function getSnapshot() {
  return navigator.onLine
}

function getServerSnapshot() {
  return true // Assume online on server
}

export function useOnlineStatus() {
  const isOnline = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const checkConnection = useCallback(async (): Promise<boolean> => {
    // Additional check by trying to fetch
    try {
      const response = await fetch("/api/ping", { method: "HEAD" })
      return response.ok
    } catch {
      return false
    }
  }, [])

  return { isOnline, checkConnection }
}
