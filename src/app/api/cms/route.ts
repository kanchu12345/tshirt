import { jsonError, jsonOk } from "@/lib/api-helpers";
import { getCmsSnapshot } from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const snapshot = await getCmsSnapshot();
    return jsonOk(snapshot);
  } catch (error) {
    console.error("[GET /api/cms] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to load CMS snapshot.", 500);
  }
}
