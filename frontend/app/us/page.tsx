import USMarketLanding, { marketMetadata } from "@/components/sections/USMarketLanding";
import { usMarket } from "@/lib/us-market";

export const metadata = marketMetadata(usMarket);
export default function Page() {
  return <USMarketLanding data={usMarket} />;
}
