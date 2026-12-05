import USMarketLanding, { marketMetadata } from "@/components/sections/USMarketLanding";
import { propertyManagement } from "@/lib/us-market";

export const metadata = marketMetadata(propertyManagement);
export default function Page() {
  return <USMarketLanding data={propertyManagement} />;
}
