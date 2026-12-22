import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Compass,
  Dumbbell,
  Shield,
  Coffee,
  Radio,
  Image as ImageIcon,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Layers,
  Map as MapIcon,
} from 'lucide-react';

interface LandingOverlayProps {
  visible: boolean;
  transitioning: boolean;
  progress: number;
  statusLabel: string;
  onEnter: () => void;
}

const HIGHLIGHTS = [
  { label: 'Total Footprint', value: '4,550 sq ft', sub: 'L-Shaped Complex' },
  { label: 'Boutique Gym', value: '1,050 sq ft', sub: 'Turf · Racks · Cardio' },
  { label: 'CQB Maze Arena', value: '2,500 sq ft', sub: '17.5 ft Industrial Truss' },
  { label: 'Support Suite', value: 'Full Access', sub: 'Armory · Briefing · Lounge' },
];

const ZONES = [
  { icon: Dumbbell, name: 'Boutique Gym Zone' },
  { icon: Coffee, name: 'Fuel & Coffee Lounge' },
  { icon: Shield, name: 'Armory & Briefing Suite' },
  { icon: Radio, name: 'Safety Airlock & Arena' },
];

type RefImageKey = '3d' | 'plan';

const REF_IMAGES: Record<RefImageKey, { src: string; title: string; label: string }> = {
  '3d': {
    src: '/3D_Model.jpeg',
    title: '3D Isometric Reference Model — 3D_Model.jpeg',
    label: '3D Model',
  },
  plan: {
    src: '/CQB_GYM.jpeg',
    title: '2D Architectural Floor Plan — CQB & GYM.jpeg',
    label: 'Floor Plan',
  },
};

export const LandingOverlay: React.FC<LandingOverlayProps> = ({
  visible,
  transitioning,
  progress,
  statusLabel,
  onEnter,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [activeImage, setActiveImage] = useState<RefImageKey>('3d');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ dragging: boolean; startX: number; startY: number; origX: number; origY: number }>({
    dragging: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
      else if (e.key === '+' || e.key === '=') setZoom((z) => Math.min(4, +(z + 0.35).toFixed(2)));
      else if (e.key === '-') setZoom((z) => Math.max(0.5, +(z - 0.35).toFixed(2)));
      else if (e.key === '0') {
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const switchImage = (key: RefImageKey) => {
    setActiveImage(key);
    resetView();
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    setZoom((z) => {
      const next = Math.max(0.5, Math.min(4, +(z + delta).toFixed(2)));
      if (next <= 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (zoom <= 1) return;
    dragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current.dragging) return;
    setPan({
      x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
      y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.dragging = false;
  };

  if (!visible) return null;
  const ready = progress >= 100;
  const currentRef = REF_IMAGES[activeImage];

  return (
    <div
      className={`fixed inset-0 z-40 flex items-center justify-center p-6 transition-opacity duration-700 ${
        transitioning ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Background reference render with backdrop blur(10px) and dark gradient */}
      <div
        className="absolute inset-0 bg-cover bg-center scale-105"
        style={{
          backgroundImage: `url('/3D_Model.jpeg')`,
          filter: 'blur(10px)',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-neutral-950/82 via-slate-950/72 to-neutral-950/88" />

      {/* Center Glassmorphic Facility Details Panel */}
      <div className="relative z-10 w-full max-w-4xl glass-panel rounded-3xl p-8 md:p-11 text-white">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-mono-tech uppercase tracking-wider">
            <Compass className="w-3.5 h-3.5" />
            1:1 Interactive 3D Walkthrough
          </span>
          <span className="text-xs font-mono-tech text-slate-300/80 uppercase tracking-widest">
            70&apos; × 50&apos; Main · 30&apos; × 35&apos; Gym Wing
          </span>
        </div>

        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-tight text-white">
          Tactical CQB Maze Arena &amp;{' '}
          <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-emerald-400 bg-clip-text text-transparent">
            Boutique Gym Facility
          </span>
        </h1>

        <p className="mt-3 text-sm md:text-base text-slate-300/90 max-w-2xl leading-relaxed">
          4,550 sq ft Total &nbsp;|&nbsp; 1,050 sq ft Boutique Gym &nbsp;|&nbsp; 2,500 sq ft High-Density CQB
          Arena &nbsp;|&nbsp; Full Support Lounge, Armory &amp; Briefing Suite. Spawn inside Gym Reception and
          explore every room with open interior flow and walkable arena stairs.
        </p>

        {/* Key Specs Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-7">
          {HIGHLIGHTS.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5 backdrop-blur-sm"
            >
              <div className="text-[11px] font-mono-tech uppercase tracking-wider text-slate-400">
                {item.label}
              </div>
              <div className="mt-1 text-lg font-bold text-white">{item.value}</div>
              <div className="text-xs text-slate-400 mt-0.5">{item.sub}</div>
            </div>
          ))}
        </div>

        {/* Zone List Chips */}
        <div className="flex flex-wrap gap-2 mt-6">
          {ZONES.map(({ icon: Icon, name }) => (
            <div
              key={name}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-xs text-slate-200"
            >
              <Icon className="w-3.5 h-3.5 text-amber-400" />
              {name}
            </div>
          ))}
        </div>

        {/* Bottom Action Row: Progress Bar + View 3D Model + Visit Facility CTA */}
        <div className="mt-8 pt-6 border-t border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex-1">
            {!ready ? (
              <div>
                <div className="flex justify-between text-xs font-mono-tech text-slate-300 mb-1.5">
                  <span>{statusLabel}</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-300"
                    style={{ width: `${Math.min(100, progress)}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-300">
                <span>
                  <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 font-mono-tech text-[11px] text-white">
                    WASD / Arrows
                  </kbd>{' '}
                  Walk
                </span>
                <span>
                  <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 font-mono-tech text-[11px] text-white">
                    Mouse
                  </kbd>{' '}
                  Look
                </span>
                <span>
                  <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 font-mono-tech text-[11px] text-white">
                    Shift
                  </kbd>{' '}
                  Sprint
                </span>
                <span>
                  <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 font-mono-tech text-[11px] text-white">
                    Space
                  </kbd>{' '}
                  Jump
                </span>
                <span>
                  <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 font-mono-tech text-[11px] text-white">
                    ESC
                  </kbd>{' '}
                  Menu
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveImage('3d');
                resetView();
                setModalOpen(true);
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl font-semibold text-sm bg-white/10 hover:bg-white/15 border border-white/20 text-white transition-all duration-200 cursor-pointer"
            >
              <ImageIcon className="w-4 h-4 text-amber-300" />
              <span>View 3D Model</span>
            </button>

            <button
              disabled={!ready}
              onClick={onEnter}
              className={`group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl font-semibold text-sm md:text-base transition-all duration-200 ${
                ready
                  ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-neutral-950 shadow-lg shadow-amber-500/25 hover:brightness-110 hover:scale-[1.02] cursor-pointer'
                  : 'bg-white/10 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span>{ready ? 'Visit Facility' : 'Loading Facility…'}</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Full-Resolution Lightbox Modal for 3D_Model.jpeg & CQB & GYM.jpeg */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-neutral-950/92 backdrop-blur-xl p-4 md:p-6"
          onClick={() => setModalOpen(false)}
        >
          {/* Top Toolbar */}
          <div
            className="flex flex-wrap items-center justify-between gap-3 pb-4 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex rounded-xl bg-white/10 border border-white/15 p-1">
                <button
                  type="button"
                  onClick={() => switchImage('3d')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    activeImage === '3d'
                      ? 'bg-amber-400 text-neutral-950'
                      : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  3D Model
                </button>
                <button
                  type="button"
                  onClick={() => switchImage('plan')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    activeImage === 'plan'
                      ? 'bg-amber-400 text-neutral-950'
                      : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <MapIcon className="w-3.5 h-3.5" />
                  Floor Plan
                </button>
              </div>
              <span className="text-xs md:text-sm font-medium text-slate-200 hidden sm:inline">
                {currentRef.title}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-1 rounded-xl bg-white/10 border border-white/15 px-2 py-1">
                <button
                  type="button"
                  onClick={() =>
                    setZoom((z) => {
                      const next = Math.max(0.5, +(z - 0.35).toFixed(2));
                      if (next <= 1) setPan({ x: 0, y: 0 });
                      return next;
                    })
                  }
                  className="p-1.5 rounded-lg text-slate-200 hover:bg-white/10 transition cursor-pointer"
                  title="Zoom out (-)"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-xs font-mono-tech text-white">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(4, +(z + 0.35).toFixed(2)))}
                  className="p-1.5 rounded-lg text-slate-200 hover:bg-white/10 transition cursor-pointer"
                  title="Zoom in (+)"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={resetView}
                  className="p-1.5 rounded-lg text-slate-200 hover:bg-white/10 transition cursor-pointer"
                  title="Reset zoom (0)"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="inline-flex items-center justify-center p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white transition cursor-pointer"
                title="Close (ESC)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Unblurred Full-Resolution Image Canvas */}
          <div
            className={`relative flex-1 overflow-hidden rounded-2xl border border-white/15 bg-black/70 flex items-center justify-center ${
              zoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'
            }`}
            onClick={(e) => e.stopPropagation()}
            onWheel={handleWheel}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onDoubleClick={() => {
              if (zoom > 1) resetView();
              else setZoom(2);
            }}
          >
            <img
              src={currentRef.src}
              alt={currentRef.title}
              draggable={false}
              className="max-w-full max-h-full object-contain select-none transition-transform duration-100"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              }}
            />
          </div>

          {/* Bottom hint */}
          <div
            className="pt-3 text-center text-[11px] font-mono-tech text-slate-400 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            Scroll or +/- to zoom · Double-click to toggle 200% · Drag to pan when zoomed · ESC to close
          </div>
        </div>
      )}
    </div>
  );
};
