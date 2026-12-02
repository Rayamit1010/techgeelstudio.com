import SpecialistServicePage, { specialistMetadata } from "@/components/templates/SpecialistServicePage";

export const metadata = specialistMetadata("conversion-tracking");

export default function Page() {
  return <SpecialistServicePage slug="conversion-tracking" />;
}
