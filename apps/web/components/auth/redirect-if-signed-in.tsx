import { redirectIfSignedIn } from "@/lib/auth/gate"

/**
 * Sends a signed-in, verified owner onward. Render inside its own
 * <Suspense fallback={null}> so the form beside it paints immediately.
 */
export async function RedirectIfSignedIn() {
  await redirectIfSignedIn()
  return null
}
