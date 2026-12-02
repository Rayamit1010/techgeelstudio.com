// Reuses exhibits already published in the current Work gallery.
// Do not describe these as case studies or add metrics without documented approval.
export const publishedHomeProjects = [
  {
    slug: "opulent-echoes", name: "Opulent Echoes", sector: "Jewellery",
    role: "Shopify storefront",
    scope: "A jewellery storefront organized around collections and occasions.",
    image: "/clients/opulent-echoes.webp",
    imageAlt: "Opulent Echoes jewellery storefront with product imagery and collection navigation",
  },
  {
    slug: "monk-mei", name: "Monk & Mei", sector: "Fashion",
    role: "Shopify website",
    scope: "An occasionwear storefront with editorial imagery and product discovery.",
    image: "/clients/monk-mei.webp",
    imageAlt: "Monk & Mei fashion storefront with occasionwear imagery",
  },
  {
    slug: "lets-blujam", name: "Let’s Blujam", sector: "Hospitality",
    role: "Website design",
    scope: "A photography-led website for browsing holiday villas in Goa.",
    image: "/clients/let-s-blujam.webp",
    imageAlt: "Let’s Blujam villa rental website with destination photography",
  },
] as const;

export type PublishedProject = (typeof publishedHomeProjects)[number];
