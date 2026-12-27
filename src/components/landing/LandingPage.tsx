import type { ReactNode } from "react";
import { GridOverlay } from "../GridOverlay";

import { AISection } from "./AISection";
import { ClosingCTA } from "./ClosingCTA";
import { AdoptionFAQ } from "./AdoptionFAQ";
import { Footer } from "./Footer";
import { HeroSection } from "./HeroSection";
import { Editorial } from "./Editorial";
import { ModuleOfTheWeekSection } from "./ModuleOfTheWeekSection";
import { Navigation } from "./Navigation";
import { ProductionTalks } from "./ProductionTalks";
import { WhyEffect } from "./WhyEffect";
import { DeveloperQuotes } from "./QuotesSection";
import { Sponsorship } from "./Sponsorship";

function SectionDivider() {
  return <div className="h-px w-full bg-zinc-200 dark:bg-zinc-800" />;
}

interface LandingPageProps {
  children?: ReactNode;
}

export function LandingPage({ children }: LandingPageProps) {
  return (
    <div className="relative min-h-screen bg-white text-zinc-900 antialiased dark:bg-zinc-950 dark:text-white">
      {/* Dithered background overlay - subtle texture across entire page (dark mode only) */}
      <div
        className="pointer-events-none fixed inset-0 z-0 hidden opacity-[0.03] dark:block"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='4'%3E%3Crect x='0' y='0' width='1' height='1' fill='white'/%3E%3Crect x='2' y='2' width='1' height='1' fill='white'/%3E%3C/svg%3E")`,
          backgroundSize: "4px 4px",
        }}
      />
      {/* Skip Navigation Link */}
      <a
        href="#main-content"
        className="absolute -left-[9999px] z-[999] rounded-br-lg bg-zinc-200 px-6 py-4 font-semibold text-zinc-900 no-underline focus:left-0 focus:top-0 dark:bg-zinc-800 dark:text-white"
      >
        Skip to main content
      </a>

      <Navigation activePath="/" />
      <GridOverlay />

      {/* Vertical border lines container */}
      <div className="pointer-events-none absolute left-0 right-0 top-0 bottom-0 z-[60] hidden lg:block">
        <div className="relative mx-auto h-full w-full max-w-[73.75rem]">
          {/* Left vertical line */}
          <div className="absolute left-0 top-0 bottom-0 w-px bg-zinc-200 dark:bg-zinc-800" />
          {/* Right vertical line */}
          <div className="absolute right-0 top-0 bottom-0 w-px bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>

      {/* Main Content */}
      <main id="main-content" className="ef-home relative w-full pt-16">
        <HeroSection />
        <SectionDivider />
        <WhyEffect />
        {children}
        <SectionDivider />
        <ProductionTalks />
        <SectionDivider />
        <Editorial />
        <SectionDivider />
        <AISection />
        <SectionDivider />
        <ModuleOfTheWeekSection />
        <SectionDivider />
        <DeveloperQuotes>
          <Sponsorship />
        </DeveloperQuotes>
        <SectionDivider />
        <AdoptionFAQ />
        <SectionDivider />
        <ClosingCTA />
      </main>

      <Footer hideCommunityBorder />
    </div>
  );
}
