export type MediaType = "movie" | "series";

export interface DownloadOption {
  quality: string;
  size: string;
  format: string;
  subtitleIncluded: boolean;
  label: string;
}

export interface MovieItem {
  id: string;
  slug: string;
  title: string;
  sinhalaTitle?: string;
  year: number;
  type: MediaType;
  genres: string[];
  rating: number;
  duration: string;
  quality: string;
  language: string;
  subtitleBy: string;
  poster: string;
  backdrop: string;
  synopsis: string;
  director: string;
  cast: string[];
  featured?: boolean;
  downloads: DownloadOption[];
}

