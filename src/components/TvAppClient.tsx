"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Hls from "hls.js";
import { IPTVChannel } from "@/lib/iptv";

export function TvAppClient({ channels }: { channels: IPTVChannel[] }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const channelRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [activeIndex, setActiveIndex] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [showOsd, setShowOsd] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const activeChannel = useMemo(
    () => channels[activeIndex] ?? null,
    [channels, activeIndex]
  );

  // Auto-hide OSD after 3.5s when channel changes
  useEffect(() => {
    setShowOsd(true);
    const timer = setTimeout(() => setShowOsd(false), 3500);
    return () => clearTimeout(timer);
  }, [activeIndex]);

  // Track fullscreen state & try auto-fullscreen on mount
  useEffect(() => {
    rootRef.current?.requestFullscreen().catch(() => {});
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const toggleFullscreen = () => {
    const el = rootRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  // Load HLS stream via local CORS proxy
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !activeChannel) return;

    setError(null);
    let hls: Hls | null = null;
    const proxiedSrc = `/api/stream?url=${encodeURIComponent(
      activeChannel.url
    )}`;

    if (Hls.isSupported()) {
      hls = new Hls({ enableWorker: true, lowLatencyMode: true });
      hls.loadSource(proxiedSrc);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => {});
      });
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          setError("Stream offline. Press ▲ / ▼ to switch channel.");
        }
      });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = proxiedSrc;
      video.play().catch(() => {});
    } else {
      setError("HLS not supported in this browser.");
    }

    return () => {
      if (hls) hls.destroy();
    };
  }, [activeChannel]);

  // Smart TV IR Remote / Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (channels.length === 0) return;

      if (e.key === "ArrowDown" || e.key === "ChannelDown") {
        e.preventDefault();
        setActiveIndex((prev) => {
          const next = prev < channels.length - 1 ? prev + 1 : 0;
          channelRefs.current[channels[next].id]?.scrollIntoView({
            block: "nearest",
            behavior: "smooth",
          });
          return next;
        });
      } else if (e.key === "ArrowUp" || e.key === "ChannelUp") {
        e.preventDefault();
        setActiveIndex((prev) => {
          const next = prev > 0 ? prev - 1 : channels.length - 1;
          channelRefs.current[channels[next].id]?.scrollIntoView({
            block: "nearest",
            behavior: "smooth",
          });
          return next;
        });
      } else if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "c" || e.key === "C") {
        e.preventDefault();
        setDrawerOpen((open) => !open);
      } else if (
        e.key === "MediaPlay" ||
        e.key === "MediaPlayPause" ||
        e.key === "Play" ||
        e.key === "p" ||
        e.key === "P"
      ) {
        e.preventDefault();
        rootRef.current?.requestFullscreen().catch(() => {});
      } else if (
        e.key === "MediaStop" ||
        e.key === "Stop" ||
        e.key === "s" ||
        e.key === "S"
      ) {
        e.preventDefault();
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        if (videoRef.current) {
          videoRef.current.muted = !videoRef.current.muted;
        }
      } else if (/^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx < channels.length) {
          setActiveIndex(idx);
          channelRefs.current[channels[idx].id]?.scrollIntoView({
            block: "nearest",
            behavior: "smooth",
          });
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [channels]);

  return (
    <div
      ref={rootRef}
      className="relative h-screen w-screen overflow-hidden bg-black text-white select-none"
    >
      {/* Full-screen Video */}
      <video
        ref={videoRef}
        playsInline
        autoPlay
        onClick={() => setDrawerOpen((o) => !o)}
        className="h-full w-full object-contain"
      />

      {/* Top-Left TV OSD */}
      {showOsd && activeChannel && (
        <div className="pointer-events-none absolute top-5 left-5 z-20 flex items-center gap-3 rounded-xl border border-white/15 bg-black/75 px-4 py-3 backdrop-blur-md">
          <span className="rounded-lg bg-rose-600 px-2.5 py-1 text-sm font-black">
            CH {activeIndex + 1}
          </span>
          {activeChannel.logo && (
            <img
              src={activeChannel.logo}
              alt={activeChannel.name}
              className="h-9 w-9 rounded bg-white/10 object-contain p-0.5"
            />
          )}
          <div>
            <p className="text-base font-bold">{activeChannel.name}</p>
            <p className="text-[11px] font-semibold tracking-wider text-emerald-400 uppercase">
              ● LIVE • {activeChannel.group}
            </p>
          </div>
        </div>
      )}

      {/* Error Overlay */}
      {error && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/70 p-6 text-center">
          <p className="rounded-xl border border-rose-500/30 bg-black/80 px-6 py-4 text-sm font-semibold text-rose-400">
            {error}
          </p>
        </div>
      )}

      {/* Left Channel Drawer */}
      {drawerOpen && (
        <aside className="absolute top-0 bottom-0 left-0 z-30 flex w-72 flex-col border-r border-white/10 bg-black/85 p-4 backdrop-blur-xl sm:w-80">
          <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-rose-600 text-xs font-black">
                TV
              </span>
              <span className="text-base font-extrabold">
                My <span className="text-rose-500">TV</span>
              </span>
            </div>
            <span className="text-[11px] text-zinc-400">
              {channels.length} CH
            </span>
          </div>

          <div className="tv-scrollbar flex-1 space-y-1.5 overflow-y-auto pr-1.5">
            {channels.map((ch, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={ch.id}
                  ref={(el) => {
                    channelRefs.current[ch.id] = el;
                  }}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition focus:ring-2 focus:ring-rose-500 focus:outline-none ${
                    active
                      ? "border-rose-500 bg-rose-600/25"
                      : "border-transparent bg-white/5 hover:bg-white/10"
                  }`}
                >
                  <span className="w-6 shrink-0 text-center text-xs font-bold text-zinc-400">
                    {idx + 1}
                  </span>
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white/10">
                    {ch.logo ? (
                      <img
                        src={ch.logo}
                        alt={ch.name}
                        className="h-full w-full object-contain p-0.5"
                      />
                    ) : (
                      <span className="text-[10px] font-bold text-zinc-400">
                        TV
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{ch.name}</p>
                    <p className="truncate text-[10px] text-zinc-400">
                      {ch.group}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <p className="mt-3 border-t border-white/10 pt-2.5 text-center text-[10px] text-zinc-400">
            ▲/▼ Channel • ◀/▶ Menu • F Fullscreen • M Mute
          </p>
        </aside>
      )}
    </div>
  );
}

