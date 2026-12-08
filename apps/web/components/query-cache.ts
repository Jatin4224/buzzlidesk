/**
 * Holds the browser's QueryClient without importing TanStack Query, so auth
 * pages (which ship no query provider) can still wipe data a previous owner
 * left in memory before navigating into the app.
 */
type ClearableClient = { clear: () => void }

let browserClient: ClearableClient | undefined

export function registerBrowserQueryClient(client: ClearableClient) {
  browserClient = client
}

/** Drops every cached query, e.g. on sign-out or before entering the app. */
export function clearBrowserQueryCache() {
  browserClient?.clear()
}
