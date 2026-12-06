import { NextRequest } from "next/server";
import { searchPhotos } from "@/lib/pexels";
import { errorResponse, parsePagination } from "@/lib/api-utils";
import { parseFilters } from "@/lib/filters";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const query = searchParams.get("query");
  const { page, perPage } = parsePagination(searchParams);
  const { orientation, size, color } = parseFilters(searchParams);

  if (!query) {
    return Response.json(
      { error: "Query parameter is required" },
      { status: 400 },
    );
  }

  try {
    const data = await searchPhotos(
      query,
      page,
      perPage,
      orientation || undefined,
      size || undefined,
      color || undefined,
    );
    return Response.json(data);
  } catch (error) {
    return errorResponse(error);
  }
}
