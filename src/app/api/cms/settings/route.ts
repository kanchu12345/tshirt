import { requireAdminSession } from "@/lib/admin-auth";
import { jsonError, jsonOk, parseJsonBody } from "@/lib/api-helpers";
import { getCmsSnapshot, updateCmsSettings } from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cms = await getCmsSnapshot();
    return jsonOk({
      siteSettings: cms.siteSettings,
      navigation: cms.navigation,
      homeSections: cms.homeSections,
      pages: cms.pages,
      updatedAt: cms.updatedAt,
    });
  } catch (error) {
    console.error("[GET /api/cms/settings] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to load CMS settings.", 500);
  }
}

async function handleSettingsMutation(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<{
    siteSettings?: Record<string, unknown>;
    navigation?: Record<string, unknown>;
    homeSections?: Record<string, unknown>;
    pages?: Record<string, unknown>;
  }>(request);
  if (!parsed.ok) return parsed.response;

  const { siteSettings, navigation, homeSections, pages } = parsed.data;
  if (!siteSettings && !navigation && !homeSections && !pages) {
    return jsonError(
      "VALIDATION_ERROR",
      "Provide at least one of: siteSettings, navigation, homeSections, pages.",
      400
    );
  }

  try {
    const updated = await updateCmsSettings({
      siteSettings,
      navigation,
      homeSections,
      pages,
    });
    return jsonOk({
      siteSettings: updated.siteSettings,
      navigation: updated.navigation,
      homeSections: updated.homeSections,
      pages: updated.pages,
      updatedAt: updated.updatedAt,
    });
  } catch (error) {
    console.error("[PUT /api/cms/settings] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to update CMS settings.", 500);
  }
}

export async function PUT(request: Request) {
  return handleSettingsMutation(request);
}

export async function PATCH(request: Request) {
  return handleSettingsMutation(request);
}
