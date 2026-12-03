"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { IPTVChannel } from "@/lib/iptv";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HlsPlayer } from "@/components/HlsPlayer";

export function LiveTvClient({ channels }: { channels: IPTVChannel[] }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("All");
  const [activeChannel, setActiveChannel] = useState<IPTVChannel | null>(
    channels[0] ?? null
  );
  const channelRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const groups = useMemo(() => {
    const unique = Array.from(new Set(channels.map((c) => c.group))).sort();
    return ["All", ...unique];
  }, [channels]);

  const filteredChannels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return channels.filter((ch) => {
      const matchesGroup =
        selectedGroup === "All" || ch.group === selectedGroup;
      const matchesSearch =
        !q ||
        ch.name.toLowerCase().includes(q) ||
        ch.group.toLowerCase().includes(q);
      return matchesGroup && matchesSearch;
    });
  }, [channels, searchQuery, selectedGroup]);

  const activeIndex = useMemo(() => {
    if (!activeChannel) return -1;
    return filteredChannels.findIndex((c) => c.id === activeChannel.id);
  }, [filteredChannels, activeChannel]);

  // Smart TV IR Remote / D-Pad Navigation: Up/Down = switch channel, 1-9 = quick jump
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }
      if (filteredChannels.length === 0) return;

      if (e.key === "ArrowDown" || e.key === "ChannelDown") {
        e.preventDefault();
        const nextIdx =
          activeIndex < filteredChannels.length - 1 ? activeIndex + 1 : 0;
        const next = filteredChannels[nextIdx];
        setActiveChannel(next);
        channelRefs.current[next.id]?.scrollIntoView({
          block: "nearest",
          behavior: "smooth",
        });
      } else if (e.key === "ArrowUp" || e.key === "ChannelUp") {
        e.preventDefault();
        const prevIdx =
          activeIndex > 0 ? activeIndex - 1 : filteredChannels.length - 1;
        const prev = filteredChannels[prevIdx];
        setActiveChannel(prev);
        channelRefs.current[prev.id]?.scrollIntoView({
          block: "nearest",
          behavior: "smooth",
        });
      } else if (/^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx < filteredChannels.length) {
          const target = filteredChannels[idx];
          setActiveChannel(target);
          channelRefs.current[target.id]?.scrollIntoView({
            block: "nearest",
            behavior: "smooth",
          });
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [filteredChannels, activeIndex]);

  return (
    <div className="min-h-screen bg-[#0b0d14] text-zinc-100">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-rose-500" />
              <h1 className="text-2xl font-extrabold tracking-tight text-white">
                My TV — Sri Lanka Live
              </h1>
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              IR Remote / Keyboard: <span className="text-zinc-200">▲ / ▼</span>{" "}
              Channel • <span className="text-zinc-200">1–9</span> Quick Jump •{" "}
              <span className="text-zinc-200">F</span> Fullscreen •{" "}
              <span className="text-zinc-200">M</span> Mute
            </p>
          </div>
          <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-zinc-300">
            {channels.length} Channels
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Video Player Column */}
          <div className="lg:col-span-2">
            {activeChannel ? (
              <div>
                <HlsPlayer
                  src={activeChannel.url}
                  title={activeChannel.name}
                  channelNumber={activeIndex >= 0 ? activeIndex + 1 : undefined}
                  logo={activeChannel.logo}
                />
                <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-[#141722] p-4">
                  <div className="flex items-center gap-3">
                    {activeChannel.logo && (
                      <img
                        src={activeChannel.logo}
                        alt={activeChannel.name}
                        className="h-11 w-11 rounded-lg bg-white/10 object-contain p-1"
                      />
                    )}
                    <div>
                      <h2 className="text-base font-bold text-white">
                        {activeIndex >= 0 ? `${activeIndex + 1}. ` : ""}
                        {activeChannel.name}
                      </h2>
                      <p className="text-xs text-zinc-400">
                        Category: {activeChannel.group}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-md bg-rose-600/20 px-2.5 py-1 text-xs font-semibold text-rose-400">
                    LIVE
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex aspect-video items-center justify-center rounded-2xl border border-white/10 bg-[#141722] text-sm text-zinc-400">
                No channels available.
              </div>
            )}
          </div>

          {/* Channel List Column */}
          <div className="flex flex-col rounded-2xl border border-white/10 bg-[#141722] p-4">
            <div className="mb-3 flex items-center gap-2 overflow-x-auto pb-1">
              {groups.map((group) => (
                <button
                  key={group}
                  type="button"
                  onClick={() => setSelectedGroup(group)}
                  className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold transition focus:ring-2 focus:ring-rose-500 focus:outline-none ${
                    selectedGroup === group
                      ? "border-rose-500 bg-rose-500/20 text-rose-300"
                      : "border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10"
                  }`}
                >
                  {group}
                </button>
              ))}
            </div>

            <div className="max-h-[480px] space-y-2 overflow-y-auto pr-1">
              {filteredChannels.map((channel, idx) => {
                const isActive = activeChannel?.id === channel.id;
                return (
                  <button
                    key={channel.id}
                    ref={(el) => {
                      channelRefs.current[channel.id] = el;
                    }}
                    type="button"
                    onClick={() => setActiveChannel(channel)}
                    className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition focus:ring-2 focus:ring-rose-500 focus:outline-none ${
                      isActive
                        ? "border-rose-500/60 bg-rose-500/15"
                        : "border-white/5 bg-white/[0.02] hover:border-white/15 hover:bg-white/5"
                    }`}
                  >
                    <span className="w-6 shrink-0 text-center text-xs font-bold text-zinc-400">
                      {idx + 1}
                    </span>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white/10">
                      {channel.logo ? (
                        <img
                          src={channel.logo}
                          alt={channel.name}
                          className="h-full w-full object-contain p-1"
                        />
                      ) : (
                        <span className="text-xs font-bold text-zinc-400">
                          TV
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">
                        {channel.name}
                      </p>
                      <p className="truncate text-[11px] text-zinc-400">
                        {channel.group}
                      </p>
                    </div>
                  </button>
                );
              })}

              {filteredChannels.length === 0 && (
                <p className="py-8 text-center text-xs text-zinc-500">
                  No channels match your search.
                </p>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
