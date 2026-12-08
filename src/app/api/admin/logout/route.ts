import { clearAdminSessionCookie } from "@/lib/admin-auth";
import { jsonOk } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const response = jsonOk({ authenticated: false });
  return clearAdminSessionCookie(response, request);
}
