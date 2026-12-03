import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MOVIES } from "@/data/movies";
import { fetchTVMazeShowById } from "@/lib/tvmaze";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export function generateStaticParams() {
  return MOVIES.map((movie) => ({ slug: movie.slug }));
}

function MovieDetailSkeleton() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="h-64 animate-pulse rounded-2xl bg-white/5" />
      <div className="mt-8 flex flex-col gap-8 md:flex-row">
        <div className="h-80 w-56 shrink-0 animate-pulse rounded-xl bg-white/5" />
        <div className="flex-1 space-y-4">
          <div className="h-8 w-2/3 animate-pulse rounded bg-white/5" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-white/5" />
          <div className="h-24 w-full animate-pulse rounded bg-white/5" />
        </div>
      </div>
    </div>
  );
}

async function MovieDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const movie = slug.startsWith("tvmaze-")
    ? await fetchTVMazeShowById(slug.replace("tvmaze-", ""))
    : MOVIES.find((m) => m.slug === slug) ?? null;

  if (!movie) {
    notFound();
  }

  return (
    <>
      {/* Backdrop Banner */}
      <div className="relative h-64 w-full overflow-hidden sm:h-80">
        <img
          src={movie.backdrop}
          alt={movie.title}
          className="h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0d14] via-[#0b0d14]/60 to-transparent" />
      </div>

      <main className="relative z-10 mx-auto -mt-32 max-w-5xl px-4 pb-12 sm:px-6">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 transition hover:text-rose-400"
          >
            ← Back to Catalog
          </Link>
        </div>

        <div className="flex flex-col gap-8 md:flex-row">
          {/* Poster */}
          <div className="w-48 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#141722] shadow-2xl sm:w-60">
            <img
              src={movie.poster}
              alt={movie.title}
              className="aspect-[2/3] w-full object-cover"
            />
          </div>

          {/* Info */}
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-rose-600 px-2.5 py-0.5 text-xs font-bold text-white uppercase">
                {movie.type}
              </span>
              <span className="rounded-md bg-amber-500/20 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                ★ {movie.rating.toFixed(1)} IMDb
              </span>
              <span className="rounded-md border border-emerald-400/30 bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                සිංහල උපසිරැසි ({movie.subtitleBy})
              </span>
            </div>

            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {movie.title}
            </h1>
            {movie.sinhalaTitle && (
              <p className="mt-1 text-base font-medium text-zinc-300">
                {movie.sinhalaTitle}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-zinc-400">
              <span>{movie.year}</span>
              <span>•</span>
              <span>{movie.duration}</span>
              <span>•</span>
              <span>{movie.language}</span>
              <span>•</span>
              <span className="text-zinc-200">{movie.quality}</span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {movie.genres.map((genre) => (
                <span
                  key={genre}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-300"
                >
                  {genre}
                </span>
              ))}
            </div>

            <p className="mt-6 leading-relaxed text-zinc-300">
              {movie.synopsis}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-white/10 pt-5 text-sm sm:grid-cols-2">
              <div>
                <span className="text-zinc-500">Director: </span>
                <span className="font-medium text-zinc-200">{movie.director}</span>
              </div>
              <div>
                <span className="text-zinc-500">Cast: </span>
                <span className="font-medium text-zinc-200">
                  {movie.cast.join(", ")}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Downloads & Subtitles Section */}
        <section className="mt-12 rounded-2xl border border-white/10 bg-[#141722] p-6">
          <h2 className="text-lg font-bold text-white">
            Download Links &amp; Sinhala Subtitles
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            Select your preferred video quality or download the Sinhala (.SRT) subtitle file.
          </p>

          <div className="mt-5 divide-y divide-white/10">
            {movie.downloads.map((item, idx) => (
              <div
                key={idx}
                className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white">{item.quality}</span>
                    {item.subtitleIncluded && (
                      <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                        Sinhala Sub
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Format: {item.format} • Size: {item.size}
                  </p>
                </div>

                <button
                  type="button"
                  className="inline-flex items-center justify-center rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-500"
                >
                  {item.label}
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}

export default function MovieDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="min-h-screen bg-[#0b0d14] text-zinc-100">
      <Navbar />
      <Suspense fallback={<MovieDetailSkeleton />}>
        <MovieDetailContent params={params} />
      </Suspense>
      <Footer />
    </div>
  );
}

