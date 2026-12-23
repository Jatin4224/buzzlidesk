/**
 * Runs once per server instance, before it handles any request. Registering
 * the in-process oRPC client here means every server component sees
 * `globalThis.$client` regardless of which module imported lib/orpc/client
 * first, and the browser bundle never reaches the server client.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./lib/orpc/client.server")
  }
}
