import { fetchSriLankaIPTV } from "@/lib/iptv";
import { LiveTvClient } from "@/components/LiveTvClient";

export default async function LiveTvPage() {
  const channels = await fetchSriLankaIPTV();

  return <LiveTvClient channels={channels} />;
}

