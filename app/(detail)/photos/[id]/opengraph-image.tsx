import { attempt } from "@/lib/load";
import { OG_SIZE, renderOgImage } from "@/lib/og";
import { getPhotoDetail } from "@/lib/pexels";

export const alt = "Pixstock photo";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const result = await attempt(async () =>
    getPhotoDetail(Number((await params).id)),
  );

  return renderOgImage(
    result.ok
      ? {
          title: result.data.alt || "Stock photo",
          subtitle: `Photo by ${result.data.photographer}`,
        }
      : { title: "Stock photo", subtitle: "Discover more on Pixstock" },
  );
}
