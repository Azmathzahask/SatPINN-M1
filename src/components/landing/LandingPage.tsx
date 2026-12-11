import React, { useCallback, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { InitializationOverlay } from './InitializationOverlay';
import { AegisNavbar } from './AegisNavbar';
import { HeroSection } from './HeroSection';
import { InvisibleThreatSection } from './InvisibleThreatSection';
import { MeetIntelligenceSection } from './MeetIntelligenceSection';
import { WorkflowPipelineSection } from './WorkflowPipelineSection';
import { ResultsShowcaseSection } from './ResultsShowcaseSection';
import { MissionControlPreviewSection } from './MissionControlPreviewSection';
import { FinalCtaSection } from './FinalCtaSection';
import { AegisLogo } from './AegisLogo';
import { RocketCursor } from './RocketCursor';

interface LandingPageProps {
  isAuthenticated: boolean;
  onNavigateMissionControl: () => void;
  onNavigateLogin: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  isAuthenticated,
  onNavigateMissionControl,
  onNavigateLogin
}) => {
  const [, setBootReady] = useState(false);

  const handleBootComplete = useCallback(() => {
    setBootReady(true);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#02040a] text-slate-100 font-space selection:bg-cyan-500/30 selection:text-cyan-200">
        <RocketCursor />
        <InitializationOverlay onComplete={handleBootComplete} />

        <AegisNavbar
          isAuthenticated={isAuthenticated}
          onNavigateMissionControl={onNavigateMissionControl}
          onNavigateLogin={onNavigateLogin}
        />

        <main>
          <HeroSection onLaunchMissionControl={onNavigateMissionControl} />
          <InvisibleThreatSection />
          <MeetIntelligenceSection />
          <WorkflowPipelineSection />
          <ResultsShowcaseSection />
          <MissionControlPreviewSection onLaunchMissionControl={onNavigateMissionControl} />
          <FinalCtaSection onInitiateMission={onNavigateMissionControl} />
        </main>

        <footer className="bg-[#02040a] border-t border-white/10 py-8 px-6">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-400">
            <div className="flex items-center gap-2.5">
              <AegisLogo className="w-6 h-6" />
              <span className="font-orbitron text-slate-200 tracking-wider">MISSION AEGIS</span>
              <span className="text-slate-600">&middot;</span>
              <span>Predict. Protect. Prolong.</span>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <span>NASA-HDBK-4002A &middot; ECSS-Q-ST-60-15C</span>
              <button
                type="button"
                onClick={onNavigateMissionControl}
                className="text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer"
              >
                Mission Control &rarr;
              </button>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
};
