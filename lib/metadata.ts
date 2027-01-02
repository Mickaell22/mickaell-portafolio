import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import type { Locale } from "@/i18n/routing"

const baseUrl = "https://mickaell.novamicktools.com"

// Shared by both root layouts: the TV home and the rest of the site.
export async function siteMetadata(locale: Locale): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "metadata" })
  const home = locale === "es" ? "/" : "/en"

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: t("siteTitle"),
      template: "%s | Mickaell Morán",
    },
    description: t("siteDescription"),
    openGraph: {
      type: "website",
      locale: locale === "es" ? "es_EC" : "en_US",
      url: `${baseUrl}${home}`,
      siteName: "Mickaell Morán",
      title: t("siteTitle"),
      description: t("siteDescription"),
      images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Mickaell Morán" }],
    },
    twitter: {
      card: "summary_large_image",
      title: t("siteTitle"),
      description: t("siteDescription"),
      images: ["/og.jpg"],
    },
    robots: { index: true, follow: true },
    alternates: {
      canonical: home,
      languages: { es: "/", en: "/en" },
    },
  }
}
