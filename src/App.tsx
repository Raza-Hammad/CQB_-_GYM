import React, { useEffect, useRef, useState } from 'react';
import { WalkthroughEngine, Telemetry } from './scene/engine';
import { ZONES } from './scene/constants';
import { LandingOverlay } from './components/LandingOverlay';
import { HUD } from './components/HUD';

export const App: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<WalkthroughEngine | null>(null);

  const [progress, setProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState('Initializing WebGL engine…');
  const [viewState, setViewState] = useState<'landing' | 'transition' | 'active'>('landing');
  const [paused, setPaused] = useState(false);
  const [telemetry, setTelemetry] = useState<Telemetry>({
    xFt: 21.8,
    zFt: 56.2,
    yFt: 0,
    yaw: 1.82,
    zone: ZONES[ZONES.length - 2],
  });

  useEffect(() => {
    if (!mountRef.current) return;
    const engine = new WalkthroughEngine(mountRef.current, {
      onProgress: (pct, label) => {
        setProgress(pct);
        setStatusLabel(label);
      },
      onTelemetry: (t) => setTelemetry(t),
      onPauseChange: (p) => setPaused(p),
      onTransitionDone: () => setViewState('active'),
    });
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const handleEnter = () => {
    setViewState('transition');
    engineRef.current?.enterFacility();
  };

  const handleReturnHome = () => {
    setViewState('landing');
    setPaused(false);
    engineRef.current?.returnToLanding();
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-neutral-950">
      <div ref={mountRef} className="w-full h-full" />

      <LandingOverlay
        visible={viewState !== 'active'}
        transitioning={viewState === 'transition'}
        progress={progress}
        statusLabel={statusLabel}
        onEnter={handleEnter}
      />

      <HUD
        active={viewState === 'active'}
        paused={paused}
        telemetry={telemetry}
        onResume={() => engineRef.current?.resume()}
        onReset={() => engineRef.current?.resetToSpawn()}
        onReturnHome={handleReturnHome}
      />
    </div>
  );
};

export default App;
