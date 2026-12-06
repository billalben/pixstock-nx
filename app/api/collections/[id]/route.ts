import type { NextRequest } from "next/server";
import { errorResponse, parsePagination } from "@/lib/api/route-helpers";
import { getCollectionMedia } from "@/lib/pexels";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    const data = await getCollectionMedia(
      id,
      parsePagination(request.nextUrl.searchParams),
    );
    return Response.json(data);
  } catch (error) {
    return errorResponse(error);
  }
}
