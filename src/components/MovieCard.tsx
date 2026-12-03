import Link from "next/link";
import { MovieItem } from "@/types/movie";

export function MovieCard({ movie }: { movie: MovieItem }) {
  return (
    <Link
      href={`/movies/${movie.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#141722] transition duration-300 hover:-translate-y-1 hover:border-rose-500/40 hover:shadow-xl hover:shadow-rose-500/10"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-900">
        <img
          src={movie.poster}
          alt={movie.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141722] via-transparent to-black/30" />

        {/* Top badges */}
        <div className="absolute top-2.5 right-2.5 left-2.5 flex items-center justify-between gap-2">
          <span className="rounded-md bg-rose-600/90 px-2 py-0.5 text-[11px] font-bold text-white backdrop-blur-sm">
            {movie.quality.split(" ")[0]}
          </span>
          <span className="flex items-center gap-1 rounded-md bg-black/70 px-2 py-0.5 text-[11px] font-semibold text-amber-400 backdrop-blur-sm">
            ★ {movie.rating.toFixed(1)}
          </span>
        </div>

        {/* Bottom Sinhala Sub badge */}
        <div className="absolute right-2.5 bottom-2.5 left-2.5 flex items-center justify-between">
          <span className="rounded-md border border-emerald-400/30 bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 backdrop-blur-sm">
            සිංහල උපසිරැසි
          </span>
          <span className="rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-zinc-300 uppercase">
            {movie.type}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <h3 className="line-clamp-1 text-sm font-bold text-white transition group-hover:text-rose-400">
            {movie.title}
          </h3>
          {movie.sinhalaTitle && (
            <p className="mt-0.5 line-clamp-1 text-xs text-zinc-400">
              {movie.sinhalaTitle}
            </p>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-zinc-400">
          <span>{movie.year}</span>
          <span className="line-clamp-1 text-right text-zinc-500">
            {movie.genres.slice(0, 2).join(" • ")}
          </span>
        </div>
      </div>
    </Link>
  );
}

