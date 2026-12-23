import { headers } from "next/headers"
import { COMMON_ERROR_STATUSES } from "@orpc/client"
import { GetMethodCsrfProtectionHandlerPlugin } from "@orpc/server/plugins"
import { RPCHandler } from "@orpc/server/fetch"
import { ERROR_STATUSES } from "@buzzlidesk/shared/contract"
import { router } from "@/lib/orpc/router"

const handler = new RPCHandler(router, {
  errorStatuses: { ...COMMON_ERROR_STATUSES, ...ERROR_STATUSES },
  // Blocks cross-site top-level GET navigations, the one way another site can
  // make the browser send our SameSite=Lax session cookie to a GET procedure.
  plugins: [new GetMethodCsrfProtectionHandlerPlugin()],
})

async function handle(request: Request) {
  const { matched, response } = await handler.handle(request, {
    prefix: "/rpc",
    context: { headers: await headers() },
  })
  return matched ? response : new Response("Not found", { status: 404 })
}

export const GET = handle
export const POST = handle
