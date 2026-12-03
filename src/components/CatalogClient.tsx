"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { GENRES } from "@/data/movies";
import { MovieItem } from "@/types/movie";
import { Navbar } from "@/components/Navbar";
import { MovieCard } from "@/components/MovieCard";
import { Footer } from "@/components/Footer";

export function CatalogClient({ initialItems }: { initialItems: MovieItem[] }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<string>("All");
  const [activeType, setActiveType] = useState<"all" | "movie" | "series">("all");

  const featured = initialItems.find((m) => m.featured) ?? initialItems[0];

  const filteredMovies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return initialItems.filter((movie) => {
      const matchesType = activeType === "all" || movie.type === activeType;
      const matchesGenre =
        selectedGenre === "All" || movie.genres.includes(selectedGenre);
      const matchesSearch =
        !q ||
        movie.title.toLowerCase().includes(q) ||
        (movie.sinhalaTitle?.toLowerCase().includes(q) ?? false) ||
        movie.genres.some((g) => g.toLowerCase().includes(q)) ||
        String(movie.year).includes(q);
      return matchesType && matchesGenre && matchesSearch;
    });
  }, [initialItems, searchQuery, selectedGenre, activeType]);

  return (
    <div className="min-h-screen bg-[#0b0d14] text-zinc-100">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeType={activeType}
        onTypeChange={setActiveType}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Featured Hero Banner */}
        {featured && !searchQuery && selectedGenre === "All" && activeType === "all" && (
          <section className="relative mb-10 overflow-hidden rounded-2xl border border-white/10 bg-[#141722]">
            <div className="relative h-[360px] w-full sm:h-[420px]">
              <img
                src={featured.backdrop}
                alt={featured.title}
                className="h-full w-full object-cover opacity-55"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0b0d14] via-[#0b0d14]/80 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0d14] via-transparent to-transparent" />

              <div className="absolute inset-0 flex flex-col justify-end p-6 sm:max-w-2xl sm:p-10">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-rose-600 px-2.5 py-0.5 text-xs font-bold text-white">
                    FEATURED
                  </span>
                  <span className="rounded-md bg-amber-500/20 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                    ★ {featured.rating.toFixed(1)} IMDb
                  </span>
                  <span className="rounded-md border border-emerald-400/30 bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                    සිංහල උපසිරැසි
                  </span>
                </div>

                <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                  {featured.title}
                </h1>
                {featured.sinhalaTitle && (
                  <p className="mt-1 text-sm font-medium text-zinc-300">
                    {featured.sinhalaTitle}
                  </p>
                )}
                <p className="mt-3 line-clamp-2 text-sm text-zinc-300 sm:line-clamp-3">
                  {featured.synopsis}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Link
                    href={`/movies/${featured.slug}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-600/25 transition hover:bg-rose-500"
                  >
                    Watch &amp; Download
                  </Link>
                  <span className="text-xs text-zinc-400">
                    {featured.year} • {featured.duration} • {featured.quality}
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Mobile Type Switcher */}
        <div className="mb-4 flex items-center gap-2 md:hidden">
          {(
            [
              { id: "all", label: "All" },
              { id: "movie", label: "Movies" },
              { id: "series", label: "TV Series" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveType(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeType === tab.id
                  ? "bg-rose-600 text-white"
                  : "bg-white/5 text-zinc-300 hover:bg-white/10"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Genre Filter Bar */}
        <section className="mb-8 flex items-center gap-2 overflow-x-auto pb-2">
          {GENRES.map((genre) => (
            <button
              key={genre}
              type="button"
              onClick={() => setSelectedGenre(genre)}
              className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                selectedGenre === genre
                  ? "border-rose-500 bg-rose-500/20 text-rose-300"
                  : "border-white/10 bg-white/5 text-zinc-300 hover:border-white/20 hover:bg-white/10"
              }`}
            >
              {genre}
            </button>
          ))}
        </section>

        {/* Results Header */}
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white sm:text-xl">
            {searchQuery
              ? `Search results for "${searchQuery}"`
              : selectedGenre === "All"
              ? "Latest Sinhala Subtitled Releases & TVmaze Series"
              : `${selectedGenre} Releases`}
          </h2>
          <span className="text-xs text-zinc-400">
            {filteredMovies.length} {filteredMovies.length === 1 ? "item" : "items"}
          </span>
        </div>

        {/* Movie Grid */}
        {filteredMovies.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {filteredMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-[#141722] py-16 text-center">
            <p className="text-base font-semibold text-zinc-300">
              No movies or series found
            </p>
            <p className="mt-1 text-sm text-zinc-500">
              Try clearing your search or selecting another genre.
            </p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

