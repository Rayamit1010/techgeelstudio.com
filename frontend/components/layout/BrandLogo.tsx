import Image from "next/image";

type BrandLogoProps = {
  className?: string;
  surface?: "light" | "dark";
  alt?: string;
};

export default function BrandLogo({ className, surface = "light", alt = "" }: BrandLogoProps) {
  return (
    <Image
      src={`/brand/techgeekstudio-${surface}.svg`}
      alt={alt}
      width={577}
      height={104}
      unoptimized
      className={className}
    />
  );
}
