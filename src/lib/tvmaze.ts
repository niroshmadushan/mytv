import { MovieItem } from "@/types/movie";

interface TVMazeShow {
  id: number;
  name: string;
  premiered?: string | null;
  genres?: string[];
  rating?: { average?: number | null };
  averageRuntime?: number | null;
  runtime?: number | null;
  language?: string | null;
  image?: { medium?: string; original?: string } | null;
  summary?: string | null;
  _embedded?: {
    cast?: Array<{ person?: { name?: string } }>;
  };
}

function stripHtml(html?: string | null): string {
  if (!html) return "No synopsis available.";
  return html.replace(/<[^>]*>/g, "").trim();
}

export function mapTVMazeShowToMovieItem(show: TVMazeShow): MovieItem {
  const year = show.premiered ? Number(show.premiered.slice(0, 4)) : 2024;
  const runtime = show.averageRuntime || show.runtime;
  const cast =
    show._embedded?.cast
      ?.map((c) => c.person?.name)
      .filter((n): n is string => Boolean(n))
      .slice(0, 6) ?? [];

  return {
    id: `tvmaze-${show.id}`,
    slug: `tvmaze-${show.id}`,
    title: show.name,
    year: Number.isNaN(year) ? 2024 : year,
    type: "series",
    genres: show.genres && show.genres.length > 0 ? show.genres : ["Drama"],
    rating: show.rating?.average ?? 7.5,
    duration: runtime ? `${runtime}m / ep` : "TV Series",
    quality: "1080p WEB-DL",
    language: show.language || "English",
    subtitleBy: "CineZub Community",
    poster:
      show.image?.medium ||
      show.image?.original ||
      "https://via.placeholder.com/500x750?text=No+Poster",
    backdrop:
      show.image?.original ||
      show.image?.medium ||
      "https://via.placeholder.com/1280x720?text=No+Backdrop",
    synopsis: stripHtml(show.summary),
    director: "TVmaze Catalog",
    cast: cast.length > 0 ? cast : ["Cast info on TVmaze"],
    downloads: [
      {
        quality: "1080p WEB-DL",
        size: "450 MB / ep",
        format: "MKV",
        subtitleIncluded: true,
        label: "Direct Download",
      },
      {
        quality: "720p WEB-DL",
        size: "220 MB / ep",
        format: "MP4",
        subtitleIncluded: true,
        label: "Direct Download",
      },
      {
        quality: "Sinhala Subtitle Only",
        size: "65 KB",
        format: "SRT",
        subtitleIncluded: true,
        label: "Download SRT",
      },
    ],
  };
}

export async function fetchTVMazeShows(limit = 20): Promise<MovieItem[]> {
  try {
    const res = await fetch("https://api.tvmaze.com/shows?page=0", {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];
    const data: TVMazeShow[] = await res.json();
    return data
      .filter((s) => Boolean(s.image?.medium))
      .slice(0, limit)
      .map(mapTVMazeShowToMovieItem);
  } catch {
    return [];
  }
}

export async function fetchTVMazeShowById(
  id: string
): Promise<MovieItem | null> {
  try {
    const res = await fetch(
      `https://api.tvmaze.com/shows/${encodeURIComponent(id)}?embed=cast`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return null;
    const data: TVMazeShow = await res.json();
    return mapTVMazeShowToMovieItem(data);
  } catch {
    return null;
  }
}

