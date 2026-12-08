import {
  attachAdminSessionCookie,
  createAdminSessionToken,
  verifyAdminCredentials,
} from "@/lib/admin-auth";
import { isNonEmptyString, jsonError, jsonOk, parseJsonBody } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const parsed = await parseJsonBody<{ username?: unknown; password?: unknown }>(request);
  if (!parsed.ok) return parsed.response;

  const { username, password } = parsed.data;
  if (!isNonEmptyString(username) || !isNonEmptyString(password)) {
    return jsonError(
      "VALIDATION_ERROR",
      "Username and password are required.",
      400,
      [
        ...(!isNonEmptyString(username)
          ? [{ field: "username", message: "Username is required." }]
          : []),
        ...(!isNonEmptyString(password)
          ? [{ field: "password", message: "Password is required." }]
          : []),
      ]
    );
  }

  if (!verifyAdminCredentials(username, password)) {
    return jsonError("UNAUTHORIZED", "Invalid username or password.", 401);
  }

  const { token, expiresAt } = createAdminSessionToken(username.trim());
  const response = jsonOk({
    authenticated: true,
    username: username.trim(),
    expiresAt: new Date(expiresAt).toISOString(),
  });
  return attachAdminSessionCookie(response, token, expiresAt, request);
}
