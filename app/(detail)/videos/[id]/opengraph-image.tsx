import { attempt } from "@/lib/load";
import { OG_SIZE, renderOgImage } from "@/lib/og";
import { getVideoDetail } from "@/lib/pexels";

export const alt = "Pixstock video";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const result = await attempt(async () =>
    getVideoDetail(Number((await params).id)),
  );

  return renderOgImage(
    result.ok
      ? {
          title: `Video by ${result.data.user.name}`,
          subtitle: `${result.data.width}x${result.data.height}`,
        }
      : { title: "Stock video", subtitle: "Discover more on Pixstock" },
  );
}
