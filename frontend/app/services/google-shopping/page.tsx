import SpecialistServicePage, { specialistMetadata } from "@/components/templates/SpecialistServicePage";

export const metadata = specialistMetadata("google-shopping");

export default function Page() {
  return <SpecialistServicePage slug="google-shopping" />;
}
