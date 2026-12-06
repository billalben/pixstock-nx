import { NextRequest } from "next/server";
import { searchVideos } from "@/lib/pexels";
import { errorResponse, parsePagination } from "@/lib/api-utils";
import { parseFilters } from "@/lib/filters";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const query = searchParams.get("query");
  const { page, perPage } = parsePagination(searchParams);
  const { orientation, size } = parseFilters(searchParams, {
    allowColor: false,
  });

  if (!query) {
    return Response.json(
      { error: "Query parameter is required" },
      { status: 400 },
    );
  }

  try {
    const data = await searchVideos(
      query,
      page,
      perPage,
      orientation || undefined,
      size || undefined,
    );
    return Response.json(data);
  } catch (error) {
    return errorResponse(error);
  }
}
