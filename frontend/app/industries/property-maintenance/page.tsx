import USMarketLanding, { marketMetadata } from "@/components/sections/USMarketLanding";
import { propertyMaintenance } from "@/lib/us-market";

export const metadata = marketMetadata(propertyMaintenance);
export default function Page() {
  return <USMarketLanding data={propertyMaintenance} />;
}
