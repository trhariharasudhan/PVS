import type { Metadata } from "next";
import { HeroExperience } from "@/components/home/hero3d/HeroExperience";
import { SareeBand } from "@/components/ui/SareeBand";
import {
  AudienceSection,
  CraftMarquee,
  FaqTeaser,
  FounderTeaser,
  IntroSection,
  JourneySection,
  ProblemsSection,
  TrendsSection,
} from "@/components/sections/HomeSections";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function HomePage() {
  return (
    <>
      {/* Cinematic 3D scroll story: loom → saree → PVS bag (static fallback built in) */}
      <HeroExperience />

      <div id="after-hero" className="scroll-mt-20">
        {/* Who we are + the three ways to order (visit / call-WhatsApp / design online) */}
        <IntroSection />
        <CraftMarquee />
        {/* Five-step made-to-order journey */}
        <JourneySection />
        {/* Trending designs people ask for — opens the designer with that design */}
        <TrendsSection />
        {/* Real buyer worries and how PVS answers them */}
        <ProblemsSection />
        {/* Families (retail) vs boutiques & wholesale */}
        <AudienceSection />
        <SareeBand colour="arakku" motif="mango" />
        {/* Founder journey teaser (unconfirmed facts hidden in production) */}
        <FounderTeaser />
        {/* Quick answers to the most common questions */}
        <FaqTeaser />
      </div>
    </>
  );
}
