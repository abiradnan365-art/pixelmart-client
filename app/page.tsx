import { Banner } from "@/components/banner"
import { Navbar } from "@/components/navbar"

export default function Page() {
  return (
    <div id="top" className="min-h-svh bg-[#fbfcff]">
      <Navbar />
      <main>
        <Banner />
      </main>
    </div>
  )
}
