import Hero from "@/app/components/Hero";
import GrowthSection from "@/app/components/GrowthSection";
import CapabilitiesSection from "@/app/components/CapabilitiesSection";

export default function Home() {
  return (
    <div className="w-full">
      <Hero />
      <GrowthSection />
      <CapabilitiesSection />
    </div>
  );
}
