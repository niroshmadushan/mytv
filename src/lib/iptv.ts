export interface IPTVChannel {
  id: string;
  name: string;
  logo?: string;
  group: string;
  url: string;
}

const LK_M3U_URL =
  "https://raw.githubusercontent.com/iptv-org/iptv/master/streams/lk.m3u";

function extractAttr(line: string, attr: string): string | undefined {
  const regex = new RegExp(`${attr}="([^"]*)"`, "i");
  const match = line.match(regex);
  return match?.[1] || undefined;
}

export function parseM3U(content: string): IPTVChannel[] {
  const lines = content.split(/\r?\n/);
  const channels: IPTVChannel[] = [];
  let currentMeta: { name: string; logo?: string; group: string } | null = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line.startsWith("#EXTINF:")) {
      const commaIndex = line.indexOf(",");
      const name =
        commaIndex !== -1 ? line.slice(commaIndex + 1).trim() : "Unknown Channel";
      const logo = extractAttr(line, "tvg-logo");
      const group = extractAttr(line, "group-title") || "General";
      currentMeta = { name, logo, group };
    } else if (!line.startsWith("#") && currentMeta) {
      if (line.startsWith("http://") || line.startsWith("https://")) {
        channels.push({
          id: `${channels.length + 1}-${currentMeta.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")}`,
          name: currentMeta.name,
          logo: currentMeta.logo,
          group: currentMeta.group,
          url: line,
        });
      }
      currentMeta = null;
    }
  }

  return channels;
}

export async function fetchSriLankaIPTV(): Promise<IPTVChannel[]> {
  try {
    const res = await fetch(LK_M3U_URL, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const text = await res.text();
    return parseM3U(text);
  } catch {
    return [];
  }
}

