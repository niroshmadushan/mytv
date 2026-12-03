import { fetchSriLankaIPTV } from "@/lib/iptv";
import { TvAppClient } from "@/components/TvAppClient";

export default async function HomePage() {
  const channels = await fetchSriLankaIPTV();

  return <TvAppClient channels={channels} />;
}
