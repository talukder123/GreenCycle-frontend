import { HeroSection } from "@/components/home/HeroSection";
import { HomeCategoriesSection } from "@/components/home/CategoriesSection";
import { WhyChooseUsSection } from "@/components/home/WhyChooseUsSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { RecyclingAwarenessSection } from "@/components/home/RecyclingAwarenessSection";

export default function Home() {
  return (
    <main className="flex-1">
      <HeroSection />
      <HomeCategoriesSection />
      <WhyChooseUsSection />
      <HowItWorksSection />
      <RecyclingAwarenessSection />
    </main>
  );
}
