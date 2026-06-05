import { IntroHeading } from '@/components/about/IntroHeading';
import { HeroStats } from '@/components/about/HeroStats';
import { TechStack } from '@/components/about/TechStack';
import { DatasetLimitations } from '@/components/about/DatasetLimitations';
import { Roadmap } from '@/components/about/Roadmap';

export default function AboutPage() {
  return (
    <div className="flex-1 overflow-auto px-4 lg:px-14 pt-6 lg:pt-10 pb-8">
      {/* Intro grid — narrative left, hero stats right */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-6 lg:gap-10 mb-8">
        <IntroHeading />
        <HeroStats />
      </div>

      <TechStack />
      <DatasetLimitations />
      <Roadmap />
    </div>
  );
}
