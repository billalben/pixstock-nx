"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import MediaCard from "@/features/media/components/MediaCard";
import { openLightboxAt } from "@/features/lightbox/store";
import { pickPreviewFile } from "@/features/videos/video-files";
import type { PexelsVideo } from "@/types/pexels";

const HOVER_PLAY_DELAY_MS = 500;

interface VideoCardProps {
  video: PexelsVideo;
  /** Videos the lightbox can page through (defaults to just this one). */
  lightboxItems?: PexelsVideo[];
}

export default function VideoCard({ video, lightboxItems }: VideoCardProps) {
  const { id, width, height, image } = video;
  const videoRef = useRef<HTMLVideoElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [loaded, setLoaded] = useState(false);
  const [previewing, setPreviewing] = useState(false);

  const preview = pickPreviewFile(video);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const startPreview = () => {
    timerRef.current = setTimeout(() => {
      setPreviewing(true);
      videoRef.current?.play().catch(() => {});
    }, HOVER_PLAY_DELAY_MS);
  };

  const stopPreview = () => {
    clearTimeout(timerRef.current);
    setPreviewing(false);
    const el = videoRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
  };

  return (
    <MediaCard
      width={width}
      height={height}
      label={`View video ${id}`}
      onOpen={() => openLightboxAt("video", video, lightboxItems)}
      favorite={{ type: "videos", data: video }}
      className="bg-surface-container-highest"
      onPointerOver={startPreview}
      onPointerOut={stopPreview}
      overlay={
        <div
          className="card-play-badge"
          style={previewing ? { display: "none" } : undefined}
        >
          <Play size={16} />
        </div>
      }
    >
      <video
        ref={videoRef}
        poster={image}
        muted
        loop
        preload="none"
        playsInline
        className={`h-full w-full scale-105 object-cover ${loaded ? "opacity-100" : "opacity-0"}`}
        onLoadedData={() => setLoaded(true)}
      >
        {preview && <source src={preview.link} type={preview.file_type} />}
      </video>
      <img
        src={image}
        alt=""
        width={width}
        height={height}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-400 ${loaded ? "opacity-0" : "opacity-100"}`}
        loading="lazy"
      />
    </MediaCard>
  );
}
