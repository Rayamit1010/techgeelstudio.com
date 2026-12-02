import type { Metadata } from "next";
import MarketPageTemplate, { marketMetadata } from "@/components/templates/MarketPageTemplate";
import { MARKETS } from "@/lib/markets";

const market = MARKETS.australia;

export const metadata: Metadata = marketMetadata(market);

export default function Page() {
  return <MarketPageTemplate market={market} />;
}
