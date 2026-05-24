import HeroSection from "../components/home/HeroSection"
import Features from "../components/home/features";

export default function Home() {
  return (
    <div className="w-full">

      <HeroSection />

      <div className="mt-12">
        <Features />
      </div>

    </div>
  )
}