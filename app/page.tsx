import { Banner } from "@/components/banner"
import { HomeSections } from "@/components/home-sections"

export default function Page() {
  return (
    <div id="top" className="min-h-svh bg-[#fbfcff]">
      <main>
        <Banner />
        <HomeSections />
      </main>
    </div>
  )
}
