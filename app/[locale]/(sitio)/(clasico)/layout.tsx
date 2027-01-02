import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"

// The first version keeps its original look: no .cuarto here.
export default function ClassicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  )
}
