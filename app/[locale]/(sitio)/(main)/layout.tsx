import { Footer } from "@/components/layout/Footer"
import { SiteHeader } from "@/components/layout/SiteHeader"

// .cuarto: same type, colors and window light as the TV home (see globals.css).
export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="cuarto">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}
