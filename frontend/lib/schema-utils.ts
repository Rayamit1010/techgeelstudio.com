/**
 * Schema Markup Utilities
 * Reusable functions for generating structured data (JSON-LD)
 */

export interface SchemaFAQ {
  "@type": "Question";
  "@id": string;
  name: string;
  acceptedAnswer: {
    "@type": "Answer";
    text: string;
  };
}

/**
 * Generate FAQPage schema from FAQ array
 * @param faqs Array of FAQ objects with question and answer
 * @param pageUrl The canonical URL of the page
 * @returns FAQPage JSON-LD schema
 */
export function generateFAQPageSchema(
  faqs: Array<{ question: string; answer: string }>,
  pageUrl: string
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq, index) => ({
      "@type": "Question",
      "@id": `${pageUrl}#faq-${index + 1}`,
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

/**
 * Generate BreadcrumbList schema
 * @param breadcrumbs Array of breadcrumb items with name and URL
 * @returns BreadcrumbList JSON-LD schema
 */
export function generateBreadcrumbSchema(
  breadcrumbs: Array<{ name: string; url: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
}

/**
 * Generate LocalBusiness schema with address
 */
export function generateLocalBusinessSchema(options: {
  name: string;
  url: string;
  telephone: string;
  email: string;
  address: {
    streetAddress: string;
    addressLocality: string;
    addressRegion: string;
    postalCode: string;
    addressCountry: string;
  };
  latitude?: number;
  longitude?: number;
  priceRange?: string;
  image?: string;
}) {
  const schema: any = {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness", "ProfessionalService"],
    name: options.name,
    url: options.url,
    telephone: options.telephone,
    email: options.email,
    image: options.image,
    address: {
      "@type": "PostalAddress",
      streetAddress: options.address.streetAddress,
      addressLocality: options.address.addressLocality,
      addressRegion: options.address.addressRegion,
      postalCode: options.address.postalCode,
      addressCountry: options.address.addressCountry,
    },
  };

  if (options.latitude && options.longitude) {
    schema.geo = {
      "@type": "GeoCoordinates",
      latitude: options.latitude,
      longitude: options.longitude,
    };
  }

  if (options.priceRange) {
    schema.priceRange = options.priceRange;
  }

  return schema;
}

/**
 * Generate Service schema
 */
export function generateServiceSchema(options: {
  name: string;
  description: string;
  url: string;
  organization: string;
  organizationId: string;
  areaServed: string;
  price?: string;
  priceCurrency?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: options.name,
    description: options.description,
    url: options.url,
    provider: {
      "@type": "Organization",
      "@id": options.organizationId,
      name: options.organization,
    },
    areaServed: {
      "@type": "Country",
      name: options.areaServed,
    },
    ...(options.price && options.priceCurrency && {
      offers: {
        "@type": "Offer",
        price: options.price,
        priceCurrency: options.priceCurrency,
        availability: "https://schema.org/InStock",
      },
    }),
  };
}

/**
 * Generate HowTo schema for instructional content
 */
export function generateHowToSchema(options: {
  name: string;
  description: string;
  steps: Array<{ name: string; text: string; image?: string }>;
  image?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: options.name,
    description: options.description,
    ...(options.image && { image: options.image }),
    step: options.steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.name,
      text: step.text,
      ...(step.image && { image: step.image }),
    })),
  };
}
