import { getAdminSession } from "@/lib/admin-auth";
import { jsonOk } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getAdminSession(request);
  if (!session) {
    return jsonOk({ authenticated: false });
  }
  return jsonOk({
    authenticated: true,
    username: session.sub,
    expiresAt: new Date(session.exp * 1000).toISOString(),
  });
}
