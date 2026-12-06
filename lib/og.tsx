import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/config/site";

export const OG_SIZE = { width: 1200, height: 630 };

/** Branded 1200×630 Open Graph card with a title and subtitle. */
export function renderOgImage({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        background: "linear-gradient(135deg, #006a67 0%, #003735 100%)",
        color: "#ffffff",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ fontSize: 40, opacity: 0.85 }}>{SITE_NAME}</div>
      <div
        style={{
          fontSize: 68,
          fontWeight: 700,
          lineHeight: 1.1,
          maxHeight: 340,
          overflow: "hidden",
        }}
      >
        {title}
      </div>
      <div style={{ fontSize: 32, opacity: 0.85 }}>{subtitle}</div>
    </div>,
    OG_SIZE,
  );
}
