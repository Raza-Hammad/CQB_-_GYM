import React, { useState } from 'react';
import { Map, MapPin, Play, RotateCcw, Home, EyeOff } from 'lucide-react';
import { Telemetry } from '../scene/engine';
import { TOTAL_H, TOTAL_W } from '../scene/constants';

interface HUDProps {
  active: boolean;
  paused: boolean;
  telemetry: Telemetry;
  onResume: () => void;
  onReset: () => void;
  onReturnHome: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  active,
  paused,
  telemetry,
  onResume,
  onReset,
  onReturnHome,
}) => {
  const [showMap, setShowMap] = useState(true);

  if (!active && !paused) return null;

  // Map blueprint coords (0..70, 0..85) to minimap SVG space
  const mx = (telemetry.xFt / TOTAL_W) * 140;
  const mz = (telemetry.zFt / TOTAL_H) * 170;
  // yaw 0 faces north (-Z), positive yaw turns left (-X)
  const dirDeg = -(telemetry.yaw * 180) / Math.PI;

  return (
    <>
      {/* Subtle center crosshair dot */}
      {!paused && (
        <div className="fixed inset-0 pointer-events-none z-20 flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-white/85 shadow-[0_0_8px_rgba(255,255,255,0.65)] ring-1 ring-black/40" />
        </div>
      )}

      {/* Top-Left: Current Zone Indicator */}
      <div className="fixed top-4 left-4 z-30 pointer-events-none flex items-center gap-3">
        <div className="glass-chip rounded-2xl px-4 py-2.5 flex items-center gap-3">
          <div
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{
              backgroundColor: telemetry.zone.accent,
              boxShadow: `0 0 12px ${telemetry.zone.accent}`,
            }}
          />
          <div>
            <div className="text-xs font-semibold text-white leading-tight flex items-center gap-1.5">
              <MapPin className="w-3 h-3 text-slate-300" />
              {telemetry.zone.name}
            </div>
            <div className="text-[10px] font-mono-tech text-slate-300/80 leading-tight mt-0.5">
              {telemetry.zone.sublabel}
              {telemetry.yFt > 1.0 ? ` · ELEV +${telemetry.yFt.toFixed(1)} FT` : ''}
            </div>
          </div>
        </div>
      </div>

      {/* Top-Right: Subtle Toggleable 2D Minimap */}
      <div className="fixed top-4 right-4 z-30 flex flex-col items-end gap-2">
        <button
          onClick={() => setShowMap((v) => !v)}
          className="glass-chip rounded-xl px-3 py-1.5 text-[11px] font-mono-tech text-slate-200 hover:bg-white/10 transition flex items-center gap-1.5 cursor-pointer"
        >
          {showMap ? <EyeOff className="w-3.5 h-3.5" /> : <Map className="w-3.5 h-3.5" />}
          {showMap ? 'Hide Map' : 'Map'}
        </button>

        {showMap && (
          <div className="glass-chip rounded-2xl p-2.5 pointer-events-none">
            <svg viewBox="0 0 140 170" className="w-36 h-44">
              {/* L-shaped building outline */}
              <path
                d="M 0 0 L 140 0 L 140 100 L 60 100 L 60 170 L 0 170 Z"
                fill="rgba(15,23,42,0.72)"
                stroke="rgba(148,163,184,0.65)"
                strokeWidth="1.5"
              />
              {/* Room zones */}
              <rect x="0" y="0" width="30" height="36" fill="rgba(122,160,106,0.18)" stroke="rgba(255,255,255,0.22)" />
              <rect x="30" y="0" width="30" height="36" fill="rgba(77,163,255,0.18)" stroke="rgba(255,255,255,0.22)" />
              <rect x="42" y="36" width="18" height="22" fill="rgba(239,68,68,0.22)" stroke="rgba(255,255,255,0.28)" />
              <line x1="60" y1="0" x2="60" y2="100" stroke="rgba(245,158,11,0.55)" strokeWidth="1" />
              <line x1="0" y1="100" x2="60" y2="100" stroke="rgba(16,185,129,0.6)" strokeWidth="1.2" />
              {/* Central Objective */}
              <rect x="90" y="40" width="20" height="20" fill="rgba(34,211,238,0.22)" stroke="rgba(34,211,238,0.65)" />
              {/* Lookout Platform */}
              <rect x="128" y="25" width="11" height="30" fill="rgba(250,204,21,0.26)" stroke="#facc15" strokeWidth="0.8" />
              {/* Turf track */}
              <rect x="49" y="116" width="9" height="50" fill="rgba(34,197,94,0.28)" />

              {/* Direction Cone + Player Dot */}
              <g transform={`translate(${mx}, ${mz}) rotate(${dirDeg})`}>
                <path d="M 0 0 L -11 -22 L 11 -22 Z" fill="rgba(250,204,21,0.28)" />
                <circle r="3.8" fill="#facc15" stroke="#0f172a" strokeWidth="1.2" />
              </g>
            </svg>
            <div className="flex justify-between text-[9px] font-mono-tech text-slate-400 px-1 mt-1">
              <span>GYM</span>
              <span>LOBBY</span>
              <span>ARENA</span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom subtle hint */}
      {!paused && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <div className="glass-chip rounded-full px-4 py-1.5 text-[11px] font-mono-tech text-slate-300/90">
            WASD Walk · Shift Sprint · Space Jump · Mouse Look · ESC Menu
          </div>
        </div>
      )}

      {/* ESC Pause Overlay */}
      {paused && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-md p-4">
          <div className="glass-panel rounded-3xl p-7 w-full max-w-sm text-white text-center">
            <div className="text-[11px] font-mono-tech uppercase tracking-widest text-amber-400 mb-1">
              Walkthrough Paused
            </div>
            <h2 className="text-2xl font-bold mb-2">{telemetry.zone.name}</h2>
            <p className="text-xs text-slate-300/80 mb-6">
              Press <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 font-mono-tech">ESC</kbd>{' '}
              or click Resume to continue exploring.
            </p>
            <div className="flex flex-col gap-2.5">
              <button
                onClick={onResume}
                className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-semibold text-sm transition cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Resume Walkthrough
              </button>
              <button
                onClick={onReset}
                className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-medium text-sm transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Reset to Gym Reception
              </button>
              <button
                onClick={onReturnHome}
                className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/10 text-slate-200 font-medium text-sm transition cursor-pointer"
              >
                <Home className="w-4 h-4" />
                Return to Landing Screen
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
