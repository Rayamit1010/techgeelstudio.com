import SpecialistServicePage, { specialistMetadata } from "@/components/templates/SpecialistServicePage";

export const metadata = specialistMetadata("website-maintenance");

export default function Page() {
  return <SpecialistServicePage slug="website-maintenance" />;
}
