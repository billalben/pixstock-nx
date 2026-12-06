"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Gauge,
  Maximize,
  Minimize,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";

interface VideoPlayerProps {
  src: string;
  poster?: string;
  className?: string;
}

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const HIDE_DELAY = 2500;
const SEEK_STEP = 5;

type WebkitVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

function formatTime(value: number): string {
  if (!Number.isFinite(value) || value < 0) return "0:00";
  const total = Math.floor(value);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function VideoPlayer({
  src,
  poster,
  className = "",
}: VideoPlayerProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [speedOpen, setSpeedOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);

  const showControls = useCallback(() => {
    setControlsVisible(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) {
        setControlsVisible(false);
        setSpeedOpen(false);
      }
    }, HIDE_DELAY);
  }, []);

  useEffect(() => () => clearTimeout(hideTimer.current), []);

  useEffect(() => {
    const onChange = () =>
      setFullscreen(document.fullscreenElement === wrapperRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, []);

  const seekTo = useCallback((time: number) => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration)) return;
    video.currentTime = Math.min(Math.max(time, 0), video.duration);
    setCurrent(video.currentTime);
  }, []);

  const changeVolume = useCallback((next: number) => {
    const video = videoRef.current;
    if (!video) return;
    const clamped = Math.min(Math.max(next, 0), 1);
    video.volume = clamped;
    video.muted = clamped === 0;
  }, []);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.muted && video.volume === 0) video.volume = 0.5;
    video.muted = !video.muted;
  }, []);

  const changeSpeed = useCallback((next: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = next;
    setSpeedOpen(false);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const wrapper = wrapperRef.current;
    const video = videoRef.current as WebkitVideo | null;
    if (!wrapper || !video) return;

    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
      return;
    }
    if (wrapper.requestFullscreen) {
      wrapper.requestFullscreen().catch(() => {});
    } else if (video.webkitEnterFullscreen) {
      // iOS Safari only supports fullscreen on the <video> element itself.
      video.webkitEnterFullscreen();
    }
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement;
      const inRange =
        target instanceof HTMLInputElement && target.type === "range";
      const video = videoRef.current;
      if (!video) return;

      switch (e.key) {
        case " ":
        case "k":
        case "K":
          if (target.tagName === "BUTTON" && e.key === " ") return;
          e.preventDefault();
          togglePlay();
          break;
        case "ArrowLeft":
          if (inRange) return;
          e.preventDefault();
          seekTo(video.currentTime - SEEK_STEP);
          break;
        case "ArrowRight":
          if (inRange) return;
          e.preventDefault();
          seekTo(video.currentTime + SEEK_STEP);
          break;
        case "ArrowUp":
          if (inRange) return;
          e.preventDefault();
          changeVolume(video.volume + 0.1);
          break;
        case "ArrowDown":
          if (inRange) return;
          e.preventDefault();
          changeVolume(video.volume - 0.1);
          break;
        case "m":
        case "M":
          e.preventDefault();
          toggleMute();
          break;
        case "f":
        case "F":
          e.preventDefault();
          toggleFullscreen();
          break;
        case "Escape":
          if (speedOpen) {
            e.preventDefault();
            setSpeedOpen(false);
          }
          return;
        default:
          return;
      }
      showControls();
    },
    [
      togglePlay,
      seekTo,
      changeVolume,
      toggleMute,
      toggleFullscreen,
      showControls,
      speedOpen,
    ],
  );

  const updateBuffered = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.buffered.length === 0) return;
    setBuffered(video.buffered.end(video.buffered.length - 1));
  }, []);

  const progress = duration ? (current / duration) * 100 : 0;
  const bufferedPct = duration ? (buffered / duration) * 100 : 0;
  const effectiveVolume = muted ? 0 : volume;
  const hideUi = playing && !controlsVisible;

  return (
    <div
      ref={wrapperRef}
      tabIndex={0}
      role="region"
      aria-label="Video player"
      onKeyDown={handleKeyDown}
      onPointerMove={showControls}
      onPointerDown={showControls}
      onMouseLeave={() => playing && setControlsVisible(false)}
      className={`group @container relative h-full w-full bg-black outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset ${hideUi ? "cursor-none" : ""} ${className}`}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        playsInline
        preload="metadata"
        onClick={togglePlay}
        onPlay={() => {
          setPlaying(true);
          showControls();
        }}
        onPause={() => {
          setPlaying(false);
          setControlsVisible(true);
        }}
        onEnded={() => {
          setPlaying(false);
          setControlsVisible(true);
        }}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
        onProgress={updateBuffered}
        onVolumeChange={(e) => {
          setVolume(e.currentTarget.volume);
          setMuted(e.currentTarget.muted);
        }}
        onRateChange={(e) => setSpeed(e.currentTarget.playbackRate)}
        className="block h-full w-full object-contain"
      />

      {/* Big centered play button while paused */}
      {!playing && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label="Play video"
          className="absolute top-1/2 left-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white transition-transform hover:scale-105 hover:bg-black/70"
        >
          <Play size={30} className="translate-x-0.5" fill="currentColor" />
        </button>
      )}

      {/* Control bar */}
      <div
        className={`absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 via-black/40 to-transparent px-3 pt-8 pb-2 text-white transition-opacity duration-200 ${hideUi ? "pointer-events-none opacity-0" : "opacity-100"}`}
      >
        {/* Seek bar */}
        <div className="relative flex h-4 items-center">
          <div className="pointer-events-none absolute inset-x-0 h-1 rounded-full bg-white/25">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-white/40"
              style={{ width: `${bufferedPct}%` }}
            />
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-primary"
              style={{ width: `${progress}%` }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={current}
            onChange={(e) => seekTo(Number(e.target.value))}
            aria-label="Seek"
            aria-valuetext={`${formatTime(current)} of ${formatTime(duration)}`}
            className="video-range relative w-full"
          />
        </div>

        <div className="mt-1 flex items-center gap-1">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? "Pause" : "Play"}
            className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/15"
          >
            {playing ? (
              <Pause size={20} fill="currentColor" />
            ) : (
              <Play size={20} fill="currentColor" />
            )}
          </button>

          <div className="flex items-center">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted || volume === 0 ? "Unmute" : "Mute"}
              className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/15"
            >
              {muted || volume === 0 ? (
                <VolumeX size={20} />
              ) : (
                <Volume2 size={20} />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={effectiveVolume}
              onChange={(e) => changeVolume(Number(e.target.value))}
              aria-label="Volume"
              aria-valuetext={`${Math.round(effectiveVolume * 100)}%`}
              className="video-range video-range-track hidden w-20 @sm:block"
            />
          </div>

          <span className="ml-1 hidden text-label-medium whitespace-nowrap tabular-nums @[15rem]:inline">
            {formatTime(current)} / {formatTime(duration)}
          </span>

          <div className="relative ml-auto">
            <button
              type="button"
              onClick={() => setSpeedOpen((o) => !o)}
              aria-label={`Playback speed ${speed}x`}
              aria-haspopup="menu"
              aria-expanded={speedOpen}
              className="flex h-9 items-center gap-1 rounded-full px-2 text-label-medium hover:bg-white/15"
            >
              <Gauge size={18} className="hidden @xs:block" />
              <span className="tabular-nums">{speed}x</span>
            </button>
            {speedOpen && (
              <div
                role="menu"
                aria-label="Playback speed"
                className="absolute right-0 bottom-full mb-2 min-w-24 rounded-lg bg-black/90 py-1 shadow-lg"
              >
                {SPEEDS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    role="menuitemradio"
                    aria-checked={s === speed}
                    onClick={() => changeSpeed(s)}
                    className={`block w-full px-4 py-1.5 text-left text-label-large tabular-nums hover:bg-white/15 ${s === speed ? "font-semibold text-white" : "text-white/75"}`}
                  >
                    {s === 1 ? "Normal" : `${s}x`}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/15"
          >
            {fullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
          </button>
        </div>
      </div>
    </div>
  );
}
