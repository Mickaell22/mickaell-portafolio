import type { Metadata, Viewport } from "next"
import { Archivo } from "next/font/google"
import { notFound } from "next/navigation"
import { hasLocale } from "next-intl"
import { setRequestLocale } from "next-intl/server"
import { routing, type Locale } from "@/i18n/routing"
import { siteMetadata } from "@/lib/metadata"
import "./tele.css"

// The canvas textures ask for the font by name, so it must stay "Archivo".
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"] })

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b0f10",
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>
}): Promise<Metadata> {
  const { locale } = await params
  return siteMetadata(locale)
}

// Own root layout: entering or leaving the TV is always a full page load, so
// the WebGL scene never outlives its page.
export default async function TeleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)

  return (
    <html lang={locale}>
      <body className={archivo.className} suppressHydrationWarning>
        {children}
      </body>
    </html>
  )
}
