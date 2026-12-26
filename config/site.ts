/**
 * PVS Brand Configuration & Business Information
 * Source of truth for all business details across the PVS platform.
 *
 * Strict Policy: No invented numbers, false certifications, or fabricated claims.
 * All details verified for Sathish Kumar / PVS, Panjakalipatti, Kalipatti, Tamil Nadu.
 */

export const siteConfig = {
  name: "PVS",
  brandTitle: "PVS Silks | Silk Saree Manufacturer, Salem | Custom & Wholesale Orders",
  tagline: "Tradition Woven Into Every Saree",
  description:
    "PVS is a silk saree manufacturer in Panjakalipatti, Kalipatti, Salem district, Tamil Nadu. We weave pattu sarees to order — your colours, your design, your choice of silk and zari — for families, boutiques and wholesale buyers.",
  // Public address used for canonical links, sitemap and share previews. pvssilks.com is NOT
  // registered (checked Dec 2026), so never default to it: use the env var, else Vercel's own
  // production URL. Set NEXT_PUBLIC_SITE_URL once a real domain is bought and connected.
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
    "https://pvs-silks.vercel.app",
  // public/og-image.png — drawn from brand colours (no stock photo)
  ogImage: "/og-image.png",

  // Approved Brand Meanings
  brandMeanings: {
    option1: {
      acronym: "PVS",
      phrase: "Pattu • Vasthiram • Saree",
      meaning: "Celebrating the sacred purity of authentic silk (Pattu), the timeless grace of traditional attire (Vasthiram), and the quintessential Indian drape (Saree).",
    },
    option2: {
      acronym: "PVS",
      phrase: "Parampariyam • Vannam • Silk",
      meaning: "Honouring ancestral heritage (Parampariyam), the vibrant artistry of auspicious shades (Vannam), and the supreme luster of natural silk (Silk).",
    },
  },

  // Verified Business Information
  business: {
    name: "PVS",
    owner: "Sathish Kumar",
    category: "Pattu Saree Manufacturer",
    positioning: "Made-to-order • Families & Wholesale",
    location: "Salem, Tamil Nadu, India",
    address: {
      street: "Raaja Veedhi",
      village: "Panjakalipatti",
      post: "Kalipatti",
      district: "Salem",
      state: "Tamil Nadu",
      pincode: "636455",
      country: "India",
      full: "Raaja Veedhi, Panjakalipatti, Kalipatti, Tamil Nadu 636455, India",
      /** Exact workshop pin, shared by PVS (Nov 2026). */
      googleMapsUrl: "https://maps.app.goo.gl/aLCR4qu56q1Usq5g6",
      /**
       * Optional embedded map. Google Maps → the PVS pin → Share → "Embed a map" → copy only the
       * src="…" URL here. Left empty on purpose: a guessed address search pointed to the wrong place.
       */
      mapEmbedUrl: "",
    },
    phone: "+91 99651 76136",
    phoneDisplay: "+91 99651 76136",
    phoneNumeric: "919965176136",
    whatsapp: "919965176136",
    whatsappDisplay: "+91 99651 76136",
    // No business email exists yet (pvssilks.com is not registered). Empty = hidden everywhere.
    // Set NEXT_PUBLIC_CONTACT_EMAIL to a real, checked inbox to show it.
    email: process.env.NEXT_PUBLIC_BUSINESS_EMAIL || process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
    emailDisplay: process.env.NEXT_PUBLIC_BUSINESS_EMAIL || process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
    businessHours: "Monday - Saturday: 9:00 AM - 8:00 PM (IST)",
    gstinPlaceholder: process.env.NEXT_PUBLIC_BUSINESS_GSTIN || "",
    loomCountPlaceholder: "Dedicated Artisanal Looms",
  },

  // Bank Wire Transfer Details (For official Tax Invoices and Remittance UI)
  // SAFETY: no fallback values. Fake defaults on an invoice can make a customer pay a
  // stranger's account. Empty means "not configured" and the invoice shows a warning.
  bank: {
    name: process.env.NEXT_PUBLIC_BANK_NAME || "",
    accountName: process.env.NEXT_PUBLIC_BANK_ACCOUNT_NAME || "",
    accountNumber: process.env.NEXT_PUBLIC_BANK_ACCOUNT_NUMBER || "",
    ifsc: process.env.NEXT_PUBLIC_BANK_IFSC || "",
    branch: process.env.NEXT_PUBLIC_BANK_BRANCH || "",
    upiId: process.env.NEXT_PUBLIC_BANK_UPI_ID || "",
  },

  // Social & Channels
  social: {
    // Only real, PVS-owned accounts (via env). Empty = not shown. Never guess a handle.
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
    instagramHandle: process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE || "",
    facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || "",
    youtube: process.env.NEXT_PUBLIC_YOUTUBE_URL || "",
  },

  // WhatsApp Message Templates (Strictly following approved messaging)
  whatsappTemplates: {
    general: () =>
      "Hi PVS, I would like to enquire about your pattu saree collections.",
    product: (productName: string, productCode: string) =>
      `Hi PVS, I'm interested in ${productName} (Product Code: ${productCode}). Please share availability and details.`,
    wholesale: () =>
      "Hi PVS, I'm interested in wholesale pattu sarees. I would like to know about available collections, minimum order quantity and wholesale pricing.",
    customOrder: (details?: string) =>
      `Hi PVS, I would like to enquire about custom weave orders. ${details ? `Details: ${details}` : ""}`.trim(),
    customLoom: "Hello PVS, I would like to inquire about custom weave production / bulk loom orders.",
  },

  // Main Desktop & Mobile Navigation Links
  navLinks: [
    { label: "Home", href: "/" },
    { label: "How We Weave", href: "/our-craft" },
    { label: "What We Weave", href: "/what-we-weave" },
    { label: "Wholesale", href: "/wholesale" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
};

/**
 * Central WhatsApp Link Generator
 * All components must use this function to prevent fragmented URLs.
 */
export function getWhatsAppLink(message: string): string {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${siteConfig.business.whatsapp}?text=${encoded}`;
}

/** True only when every bank field needed for a remittance is configured. */
export function isBankConfigured(): boolean {
  const b = siteConfig.bank;
  return Boolean(b.name && b.accountName && b.accountNumber && b.ifsc);
}
