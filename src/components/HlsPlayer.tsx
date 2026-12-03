"use client";

import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";

interface HlsPlayerProps {
  src: string;
  title: string;
  channelNumber?: number;
  logo?: string;
}

export function HlsPlayer({ src, title, channelNumber, logo }: HlsPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showOsd, setShowOsd] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Show channel OSD briefly when channel changes
  useEffect(() => {
    setShowOsd(true);
    const timer = setTimeout(() => setShowOsd(false), 3500);
    return () => clearTimeout(timer);
  }, [src, title]);

  // Track fullscreen state
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  // Keyboard / IR Remote shortcuts for player: F = Fullscreen, M = Mute, Space/Enter = Play/Pause
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }
      if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        if (videoRef.current) {
          videoRef.current.muted = !videoRef.current.muted;
        }
      } else if (e.key === " " || e.key === "MediaPlayPause") {
        e.preventDefault();
        if (videoRef.current) {
          if (videoRef.current.paused) {
            videoRef.current.play().catch(() => {});
          } else {
            videoRef.current.pause();
          }
        }
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    setError(null);
    let hls: Hls | null = null;
    const proxiedSrc = `/api/stream?url=${encodeURIComponent(src)}`;

    if (Hls.isSupported()) {
      hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
      });
      hls.loadSource(proxiedSrc);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => {
          // Autoplay may be blocked by browser; user can click play
        });
      });
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          setError(
            "This stream is currently offline. Press ▲ / ▼ on your remote to switch channels."
          );
        }
      });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = proxiedSrc;
      video.play().catch(() => {});
    } else {
      setError("HLS playback is not supported in this browser.");
    }

    return () => {
      if (hls) {
        hls.destroy();
      }
    };
  }, [src]);

  return (
    <div
      ref={containerRef}
      className="group relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl"
    >
      <video
        ref={videoRef}
        controls
        playsInline
        className="h-full w-full"
        aria-label={title}
      />

      {/* TV On-Screen Display (OSD) Banner */}
      {showOsd && (
        <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-3 rounded-xl border border-white/15 bg-black/75 px-4 py-2.5 backdrop-blur-md">
          {channelNumber && (
            <span className="rounded-lg bg-rose-600 px-2.5 py-1 text-sm font-black text-white">
              CH {channelNumber}
            </span>
          )}
          {logo && (
            <img
              src={logo}
              alt={title}
              className="h-8 w-8 rounded bg-white/10 object-contain p-0.5"
            />
          )}
          <div>
            <p className="text-sm font-bold text-white">{title}</p>
            <p className="text-[10px] font-semibold tracking-wider text-emerald-400 uppercase">
              ● LIVE
            </p>
          </div>
        </div>
      )}

      {/* Fullscreen Button */}
      <button
        type="button"
        onClick={toggleFullscreen}
        className="absolute top-4 right-4 rounded-lg border border-white/15 bg-black/70 px-3 py-1.5 text-xs font-semibold text-white opacity-85 backdrop-blur-md transition hover:bg-rose-600 focus:opacity-100 focus:ring-2 focus:ring-rose-500 focus:outline-none"
      >
        {isFullscreen ? "Exit Fullscreen (F)" : "Fullscreen (F)"}
      </button>

      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 p-6 text-center">
          <p className="text-sm font-semibold text-rose-400">{error}</p>
        </div>
      )}
    </div>
  );
}
