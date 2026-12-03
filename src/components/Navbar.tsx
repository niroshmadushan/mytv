"use client";

import Link from "next/link";

interface NavbarProps {
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  activeType?: "all" | "movie" | "series";
  onTypeChange?: (type: "all" | "movie" | "series") => void;
}

export function Navbar({
  searchQuery = "",
  onSearchChange,
  activeType = "all",
  onTypeChange,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0b0d14]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-8">
          <Link href="/live-tv" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-rose-500 to-amber-500 text-sm font-black text-white shadow-lg shadow-rose-500/20">
              TV
            </span>
            <div className="leading-tight">
              <span className="text-xl font-extrabold tracking-tight text-white">
                My <span className="text-rose-500">TV</span>
              </span>
              <p className="text-[10px] font-medium tracking-wider text-zinc-400 uppercase">
                Sri Lanka Live IPTV
              </p>
            </div>
          </Link>

          {onTypeChange ? (
            <nav className="hidden items-center gap-1 md:flex">
              {(
                [
                  { id: "all", label: "Home" },
                  { id: "movie", label: "Movies" },
                  { id: "series", label: "TV Series" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTypeChange(tab.id)}
                  className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                    activeType === tab.id
                      ? "bg-rose-500/15 text-rose-400"
                      : "text-zinc-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
              <Link
                href="/live-tv"
                className="ml-1 inline-flex items-center gap-1.5 rounded-lg bg-rose-500/10 px-3.5 py-1.5 text-sm font-semibold text-rose-400 transition hover:bg-rose-500/20"
              >
                <span className="h-2 w-2 rounded-full bg-rose-500" />
                Live TV
              </Link>
            </nav>
          ) : (
            <nav className="hidden items-center gap-1 md:flex">
              <Link
                href="/"
                className="rounded-lg px-3.5 py-1.5 text-sm font-medium text-zinc-300 transition hover:bg-white/5 hover:text-white"
              >
                Home
              </Link>
              <Link
                href="/live-tv"
                className="ml-1 inline-flex items-center gap-1.5 rounded-lg bg-rose-500/10 px-3.5 py-1.5 text-sm font-semibold text-rose-400 transition hover:bg-rose-500/20"
              >
                <span className="h-2 w-2 rounded-full bg-rose-500" />
                Live TV
              </Link>
            </nav>
          )}
        </div>

        {onSearchChange && (
          <div className="relative w-full sm:w-72">
            <svg
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z"
              />
            </svg>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search movies, series..."
              className="w-full rounded-xl border border-white/10 bg-white/5 py-2 pr-3 pl-9 text-sm text-white placeholder-zinc-400 outline-none transition focus:border-rose-500/60 focus:bg-white/10"
            />
          </div>
        )}
      </div>
    </header>
  );
}

