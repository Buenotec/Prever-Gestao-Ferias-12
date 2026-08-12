import React, { useState, useRef } from 'react';
import { 
  BarChart3, Layers, FileText, Settings, ArrowRight, ShieldCheck, 
  Users, Calendar, AlertTriangle, Sparkles, Anchor, Play, Pause, CalendarRange
} from 'lucide-react';
import { BrandSettings, DashboardStats as StatsType, VacationRecord, AppTab } from '../types';

interface HomeViewProps {
  setActiveTab: (tab: AppTab) => void;
  stats: StatsType;
  vacations: VacationRecord[];
  brandSettings?: BrandSettings;
  theme: 'light' | 'dark';
  onExportPDF: () => void;
}

// ⛵ Official Prever Ark / Boat Logo SVG (Exact Match to Image Attached)
const PreverBoatSVG: React.FC<{ 
  className?: string; 
  color?: string; 
  style?: React.CSSProperties;
  opacity?: number;
}> = ({ className = '', color = 'currentColor', style, opacity = 1 }) => (
  <svg
    viewBox="0 0 140 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ opacity, ...style }}
  >
    <g fill={color}>
      {/* 1. House/Cabin Pitch Roof inside the Boat */}
      <path d="M 46 42 L 64 24 C 65 23 67 23 68 24 L 92 42 Z" />
      <path d="M 52 42 L 66 28 L 86 42 Z" fillOpacity="0.4" />
      
      {/* 2. Bow/Prow Tall Vertical Column on the Right */}
      <path d="M 102 18 C 104 18 106 20 106 22 L 106 65 C 106 78 98 86 86 90 C 84 89 83 87 84 85 C 93 82 98 75 98 64 L 98 22 C 98 20 100 18 102 18 Z" />

      {/* 3. Stern Short Rim Column on the Left */}
      <path d="M 32 38 C 30 38 28 40 28 42 L 28 58 C 28 64 32 70 38 72 C 37 70 36 68 36 65 L 36 42 C 36 40 34 38 32 38 Z" />

      {/* 4. Curved Slats/Planks of the Boat Hull (4 Stacked Layers) */}
      <path d="M 32 46 C 42 56 60 62 82 58 C 92 56 98 52 102 46 C 103 48 102 51 100 53 C 95 60 86 65 74 66 C 54 67 38 58 30 49 C 30 47 31 46 32 46 Z" />
      <path d="M 33 55 C 43 64 61 71 81 67 C 91 65 97 60 101 54 C 102 56 101 59 99 61 C 94 68 85 73 73 74 C 53 75 37 66 31 58 C 31 56 32 55 33 55 Z" />
      <path d="M 35 64 C 45 73 62 79 80 75 C 89 73 95 68 99 62 C 100 64 99 67 97 69 C 92 76 83 81 71 82 C 52 83 38 74 33 67 C 33 65 34 64 35 64 Z" />
      <path d="M 38 73 C 48 81 63 87 79 82 C 87 80 93 75 96 69 C 97 71 96 74 94 76 C 89 83 80 88 68 89 C 51 90 39 82 36 75 C 36 74 37 73 38 73 Z" />
    </g>
  </svg>
);

// ✨ 4-Point Cosmic Sparkle Star SVG Component
const SparkleStarSVG: React.FC<{ size?: number; color?: string; className?: string; style?: React.CSSProperties }> = ({
  size = 16,
  color = '#ffffff',
  className = '',
  style
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} style={style}>
    <path
      d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z"
      fill={color}
    />
  </svg>
);

// 🌌 Starfield Universe Canvas (Deep 3D Space & Moving Stars Parallax)
const StarfieldUniverseCanvas: React.FC = () => {
  const smallStars = Array.from({ length: 70 }, (_, i) => ({
    id: i,
    top: `${(i * 17 + 7) % 100}%`,
    left: `${(i * 23 + 13) % 100}%`,
    size: (i % 3) + 1,
    delay: `${(i * 0.3) % 4}s`,
    duration: `${2 + (i % 3)}s`,
    color: i % 5 === 0 ? '#38bdf8' : i % 7 === 0 ? '#d946ef' : i % 9 === 0 ? '#f59e0b' : '#ffffff',
  }));

  const sparkleStars = Array.from({ length: 24 }, (_, i) => ({
    id: i,
    top: `${(i * 19 + 11) % 95}%`,
    left: `${(i * 31 + 5) % 95}%`,
    size: 8 + (i % 3) * 6,
    delay: `${(i * 0.6) % 5}s`,
    duration: `${3 + (i % 4)}s`,
    color: i % 4 === 0 ? '#38bdf8' : i % 3 === 0 ? '#a855f7' : i % 5 === 0 ? '#34d399' : '#fef08a',
  }));

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Deep Space Cosmic Dust Gradient Nebulas */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-950/40 via-slate-950/90 to-slate-950" />
      <div className="absolute -top-32 left-1/4 w-[700px] h-[700px] bg-cyan-600/10 rounded-full blur-[160px] animate-pulse" />
      <div className="absolute top-1/2 -right-32 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[150px] animate-pulse" style={{ animationDuration: '9s' }} />
      <div className="absolute -bottom-32 left-1/3 w-[650px] h-[650px] bg-blue-600/10 rounded-full blur-[140px] animate-pulse" style={{ animationDuration: '12s' }} />

      {/* Layer 1: Distant Small Twinkling Stars (Parallax Drifting) */}
      <div className="absolute inset-0 animate-star-slow">
        {smallStars.map((star) => (
          <div
            key={star.id}
            className="absolute rounded-full animate-star-twinkle"
            style={{
              top: star.top,
              left: star.left,
              width: `${star.size}px`,
              height: `${star.size}px`,
              backgroundColor: star.color,
              boxShadow: `0 0 ${star.size * 3}px ${star.color}`,
              animationDelay: star.delay,
              animationDuration: star.duration,
            }}
          />
        ))}
      </div>

      {/* Layer 2: Sparkling 4-Point Star Shapes */}
      <div className="absolute inset-0 animate-star-fast">
        {sparkleStars.map((star) => (
          <div
            key={star.id}
            className="absolute animate-star-twinkle"
            style={{
              top: star.top,
              left: star.left,
              animationDelay: star.delay,
              animationDuration: star.duration,
            }}
          >
            <SparkleStarSVG
              size={star.size}
              color={star.color}
              className="filter drop-shadow-[0_0_8px_currentColor]"
            />
          </div>
        ))}
      </div>

      {/* Layer 3: Passing Shooting Meteors across the Sky */}
      <div className="absolute top-[12%] left-[5%] w-36 h-[2px] bg-gradient-to-r from-cyan-400 via-white to-transparent rounded-full animate-meteor" />
      <div className="absolute top-[42%] left-[35%] w-48 h-[2px] bg-gradient-to-r from-fuchsia-400 via-white to-transparent rounded-full animate-meteor" style={{ animationDelay: '3.5s', animationDuration: '10s' }} />
      <div className="absolute top-[68%] left-[15%] w-40 h-[2px] bg-gradient-to-r from-amber-300 via-white to-transparent rounded-full animate-meteor" style={{ animationDelay: '6s', animationDuration: '12s' }} />
    </div>
  );
};

// 🔮 Interactive 3D Card Wrapper Component with Mouse Tilt & Light Beam Sweep Effect
interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  accentColor?: 'cyan' | 'blue' | 'emerald' | 'purple';
}

const TiltCard: React.FC<TiltCardProps> = ({ 
  children, 
  className = '', 
  onClick, 
  accentColor = 'cyan' 
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotate, setRotate] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [glarePos, setGlarePos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState<boolean>(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Calculate rotation (-15deg to +15deg max)
    const rotateX = -((y - centerY) / centerY) * 12;
    const rotateY = ((x - centerX) / centerX) * 12;

    setRotate({ x: rotateX, y: rotateY });
    setGlarePos({ x: (x / rect.width) * 100, y: (y / rect.height) * 100 });
  };

  const handleMouseEnter = () => setIsHovered(true);

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotate({ x: 0, y: 0 });
    setGlarePos({ x: 50, y: 50 });
  };

  const accentGradients = {
    cyan: 'from-cyan-500/20 via-cyan-400/10 to-transparent border-cyan-500/60 shadow-[0_0_30px_rgba(6,182,212,0.35)]',
    blue: 'from-blue-500/20 via-blue-400/10 to-transparent border-blue-500/60 shadow-[0_0_30px_rgba(59,130,246,0.35)]',
    emerald: 'from-emerald-500/20 via-emerald-400/10 to-transparent border-emerald-500/60 shadow-[0_0_30px_rgba(16,185,129,0.35)]',
    purple: 'from-purple-500/20 via-purple-400/10 to-transparent border-purple-500/60 shadow-[0_0_30px_rgba(168,85,247,0.35)]'
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`group relative perspective-1000 cursor-pointer transition-all duration-300 ${className}`}
    >
      <div
        className={`relative w-full h-full rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl transition-all duration-200 ease-out preserve-3d overflow-hidden ${
          isHovered ? accentGradients[accentColor] : 'hover:border-slate-700 shadow-xl'
        }`}
        style={{
          transform: isHovered 
            ? `perspective(1000px) rotateX(${rotate.x}deg) rotateY(${rotate.y}deg) scale3d(1.04, 1.04, 1.04)`
            : 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
        }}
      >
        {/* ⚡ FEIXE DE LUZ DIAGONAL (LIGHT BEAM SWEEP EFFECT) */}
        <div 
          className={`absolute -inset-full pointer-events-none z-20 transition-opacity duration-500 ${
            isHovered ? 'opacity-100' : 'opacity-40'
          }`}
        >
          <div className="w-1/3 h-[250%] bg-gradient-to-r from-transparent via-cyan-200/35 via-white/40 to-transparent transform -rotate-45 animate-shine-beam" />
        </div>

        {/* 🌟 CURSOR DYNAMIC RADIAL LIGHT BEAM GLOW */}
        {isHovered && (
          <div 
            className="absolute inset-0 pointer-events-none z-10 transition-opacity duration-300"
            style={{
              background: `radial-gradient(400px circle at ${glarePos.x}% ${glarePos.y}%, rgba(255, 255, 255, 0.18), transparent 60%)`
            }}
          />
        )}

        {/* Card Body Inner Content */}
        <div className="relative z-10 w-full h-full p-5 flex flex-col justify-between space-y-4">
          {children}
        </div>
      </div>
    </div>
  );
};

export const HomeView: React.FC<HomeViewProps> = ({
  setActiveTab,
  stats,
  vacations,
  brandSettings,
  theme,
  onExportPDF,
}) => {
  const isDark = theme === 'dark';
  const logoUrl = brandSettings?.logoUrl || 'https://raw.githubusercontent.com/Buenotec/Logo-Prever/refs/heads/main/logo_Prever.png';

  // Animation Controls State
  const [boatOpacity, setBoatOpacity] = useState<number>(0.25);
  const [isAnimationPaused, setIsAnimationPaused] = useState<boolean>(false);
  const [animationSpeed] = useState<number>(1);

  // 3D Logo Tilt Mouse State
  const logoRef = useRef<HTMLDivElement>(null);
  const [logoRotate, setLogoRotate] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [logoIsHovered, setLogoIsHovered] = useState<boolean>(false);
  const [logoLightPos, setLogoLightPos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });

  const handleLogoMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!logoRef.current) return;
    const rect = logoRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = -((y - centerY) / centerY) * 16;
    const rotateY = ((x - centerX) / centerX) * 16;

    setLogoRotate({ x: rotateX, y: rotateY });
    setLogoLightPos({ x: (x / rect.width) * 100, y: (y / rect.height) * 100 });
  };

  const handleLogoMouseEnter = () => setLogoIsHovered(true);
  const handleLogoMouseLeave = () => {
    setLogoIsHovered(false);
    setLogoRotate({ x: 0, y: 0 });
    setLogoLightPos({ x: 50, y: 50 });
  };

  // Metrics
  const totalVacations = vacations.length;
  const criticalCount = stats.prazoCriticoCount || 0;
  const attentionCount = stats.prazoAtencaoCount || 0;
  const inComplianceCount = Math.max(0, totalVacations - criticalCount - attentionCount - (stats.vencidasDobroCount || 0));
  const complianceRate = totalVacations > 0 ? ((inComplianceCount / totalVacations) * 100).toFixed(1) : '100.0';

  const animationPlayState = isAnimationPaused ? 'paused' : 'running';

  return (
    <div className={`relative min-h-screen w-full overflow-hidden flex flex-col justify-between font-sans transition-colors duration-500 ${
      isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-900 text-white'
    }`}>

      {/* ⛵ ANIMATED BOAT & CYBER NEON SIDE TRACKS BACKGROUND CANVAS */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        
        {/* Deep 3D Universe Starfield Component */}
        <StarfieldUniverseCanvas />

        {/* Cyber Grid Pattern Overlay */}
        <div className="absolute inset-0 cyber-grid-bg opacity-25 pointer-events-none z-[1]" />

        {/* ⚡ LATERAL NEON LASER TRACKS & GLOWING MOVING LINES (SIDE ANIMATION) */}
        {/* Left Side Laser Tracks */}
        <div className="absolute left-0 top-0 bottom-0 w-32 sm:w-64 pointer-events-none z-10 overflow-hidden">
          {/* Laser Track 1 (Cyan) */}
          <div className="absolute top-[15%] left-0 w-full h-[2px] bg-gradient-to-r from-cyan-500 via-cyan-400 to-transparent shadow-[0_0_12px_#06b6d4] animate-laser-right" />
          {/* Laser Track 2 (Magenta/Pink) */}
          <div className="absolute top-[35%] left-0 w-full h-[2px] bg-gradient-to-r from-fuchsia-500 via-pink-500 to-transparent shadow-[0_0_15px_#d946ef] animate-laser-right" style={{ animationDelay: '2.5s', animationDuration: '7s' }} />
          {/* Laser Track 3 (Blue) */}
          <div className="absolute top-[65%] left-0 w-full h-[2px] bg-gradient-to-r from-blue-500 via-indigo-400 to-transparent shadow-[0_0_12px_#3b82f6] animate-laser-right" style={{ animationDelay: '4.8s', animationDuration: '8.5s' }} />
          {/* Laser Track 4 (Amber/Gold) */}
          <div className="absolute top-[85%] left-0 w-full h-[2px] bg-gradient-to-r from-amber-400 via-yellow-300 to-transparent shadow-[0_0_14px_#f59e0b] animate-laser-right" style={{ animationDelay: '1.2s', animationDuration: '6.5s' }} />
          
          {/* Glowing Side Ambient Spotlights */}
          <div className="absolute top-1/4 -left-20 w-48 h-96 bg-cyan-500/20 blur-[100px] rounded-full animate-pulse" />
          <div className="absolute top-2/3 -left-20 w-48 h-96 bg-fuchsia-600/20 blur-[110px] rounded-full animate-pulse" style={{ animationDuration: '7s' }} />
        </div>

        {/* Right Side Laser Tracks */}
        <div className="absolute right-0 top-0 bottom-0 w-32 sm:w-64 pointer-events-none z-10 overflow-hidden">
          {/* Laser Track 1 (Magenta/Purple) */}
          <div className="absolute top-[22%] right-0 w-full h-[2px] bg-gradient-to-l from-fuchsia-500 via-purple-400 to-transparent shadow-[0_0_14px_#d946ef] animate-laser-left" style={{ animationDelay: '0.8s', animationDuration: '7.5s' }} />
          {/* Laser Track 2 (Cyan) */}
          <div className="absolute top-[48%] right-0 w-full h-[2px] bg-gradient-to-l from-cyan-400 via-teal-300 to-transparent shadow-[0_0_15px_#22d3ee] animate-laser-left" style={{ animationDelay: '3.2s', animationDuration: '6s' }} />
          {/* Laser Track 3 (Neon Green) */}
          <div className="absolute top-[75%] right-0 w-full h-[2px] bg-gradient-to-l from-emerald-400 via-green-300 to-transparent shadow-[0_0_12px_#10b981] animate-laser-left" style={{ animationDelay: '5.1s', animationDuration: '9s' }} />

          {/* Glowing Side Ambient Spotlights */}
          <div className="absolute top-1/3 -right-20 w-48 h-96 bg-purple-600/20 blur-[100px] rounded-full animate-pulse" style={{ animationDuration: '9s' }} />
          <div className="absolute bottom-10 -right-20 w-48 h-96 bg-cyan-500/20 blur-[110px] rounded-full animate-pulse" style={{ animationDuration: '6s' }} />
        </div>

        {/* ⛵ BOAT 1: MAIN PREVER BOAT (Dynamic Diagonal Sailing TL -> BR across Universe) */}
        <div 
          className="absolute top-0 left-0 w-[300px] sm:w-[480px] md:w-[650px] h-auto animate-boat-diagonal-tlbr transition-opacity duration-500 z-10"
          style={{ animationPlayState, animationDuration: `${28 / animationSpeed}s` }}
        >
          <PreverBoatSVG 
            color="#ffffff" 
            opacity={boatOpacity * 1.25} 
            className="w-full h-full filter drop-shadow-[0_0_45px_rgba(56,189,248,0.7)] drop-shadow-[0_0_90px_rgba(6,182,212,0.4)]"
          />
        </div>

        {/* ⛵ BOAT 2: SECOND PREVER BOAT (Dynamic Diagonal Sailing TR -> BL across Universe) */}
        <div 
          className="absolute top-0 right-0 w-[240px] sm:w-[380px] md:w-[520px] h-auto animate-boat-diagonal-trbl transition-opacity duration-500 z-10"
          style={{ animationPlayState, animationDuration: `${34 / animationSpeed}s`, animationDelay: '-12s' }}
        >
          <PreverBoatSVG 
            color="#38bdf8" 
            opacity={boatOpacity * 0.95} 
            className="w-full h-full filter drop-shadow-[0_0_35px_rgba(168,85,247,0.6)]"
          />
        </div>

        {/* ⛵ BOAT 3: THIRD PREVER BOAT (Continuous Diagonal Sweep Orbit) */}
        <div 
          className="absolute top-1/4 left-1/4 w-[260px] sm:w-[420px] md:w-[540px] h-auto animate-boat-diagonal-orbit transition-opacity duration-500 z-10"
          style={{ animationPlayState, animationDuration: `${45 / animationSpeed}s` }}
        >
          <PreverBoatSVG 
            color="#a5f3fc" 
            opacity={boatOpacity * 0.85} 
            className="w-full h-full filter drop-shadow-[0_0_40px_rgba(34,211,238,0.6)]"
          />
        </div>



      </div>

      {/* 🎛️ TOP CONTROLS BAR (Animation & Opacity Adjuster) */}
      <header className="relative z-20 p-4 sm:p-6 flex items-center justify-between gap-4">
        {/* Left Brand Badge */}
        <div className="flex items-center gap-3">
          <div className="relative p-2 rounded-xl bg-slate-900/80 border border-cyan-500/40 backdrop-blur-md shadow-lg shadow-cyan-500/20">
            <PreverBoatSVG color="#06b6d4" opacity={1} className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <span className="font-extrabold text-sm tracking-tight text-white block">Grupo Prever</span>
            <span className="text-[10px] font-bold text-cyan-400 block tracking-wider uppercase">Portal de Inteligência</span>
          </div>
        </div>

        {/* Right Animation Controller Pill */}
        <div className="flex items-center gap-2 bg-slate-900/80 border border-slate-700/80 rounded-2xl p-1.5 backdrop-blur-md text-xs shadow-xl">
          <span className="px-2.5 py-1 text-[11px] font-bold text-slate-300 hidden sm:inline-flex items-center gap-1.5">
            <Anchor className="w-3.5 h-3.5 text-cyan-400 animate-spin-slow" />
            Navegação do Barquinho:
          </span>

          {/* Opacity Selector Buttons */}
          <div className="flex items-center bg-slate-800/80 rounded-xl p-0.5 border border-slate-700/50">
            <button
              onClick={() => setBoatOpacity(0.1)}
              className={`px-2 py-1 text-[10px] font-bold rounded-lg transition-all ${
                boatOpacity === 0.1 ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
              title="Transparência Leve (10%)"
            >
              10%
            </button>
            <button
              onClick={() => setBoatOpacity(0.25)}
              className={`px-2 py-1 text-[10px] font-bold rounded-lg transition-all ${
                boatOpacity === 0.25 ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
              title="Transparência Média (25%)"
            >
              25%
            </button>
            <button
              onClick={() => setBoatOpacity(0.45)}
              className={`px-2 py-1 text-[10px] font-bold rounded-lg transition-all ${
                boatOpacity === 0.45 ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
              title="Transparência Vívida (45%)"
            >
              45%
            </button>
          </div>

          {/* Pause / Play Animation Toggle */}
          <button
            onClick={() => setIsAnimationPaused(!isAnimationPaused)}
            className={`p-1.5 rounded-xl transition-all border ${
              isAnimationPaused 
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' 
                : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 hover:bg-cyan-500/30'
            }`}
            title={isAnimationPaused ? 'Retomar animação dos barquinhos' : 'Pausar animação dos barquinhos'}
          >
            {isAnimationPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
        </div>
      </header>

      {/* 🚀 CENTRAL ANIMATED HERO PORTAL CONTENT */}
      <main className="relative z-10 max-w-5xl mx-auto px-4 py-6 sm:py-8 flex flex-col items-center text-center my-auto space-y-8 sm:space-y-10">
        
        {/* 🌟 ENLARGED 3D INTERACTIVE LOGO CARD WITH FEIXE DE LUZ */}
        <div 
          ref={logoRef}
          onClick={() => setActiveTab('dashboard')}
          onMouseMove={handleLogoMouseMove}
          onMouseEnter={handleLogoMouseEnter}
          onMouseLeave={handleLogoMouseLeave}
          className="relative cursor-pointer perspective-1000 group py-2"
        >
          {/* Animated Pulsing Outer Aura Glow */}
          <div className="absolute -inset-6 rounded-3xl bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 opacity-60 blur-2xl group-hover:opacity-100 group-hover:scale-110 transition-all duration-500 animate-pulse" />
          
          {/* 3D Glass Emblem Container */}
          <div 
            className={`relative p-8 sm:p-12 sm:min-w-[360px] md:min-w-[440px] rounded-3xl bg-slate-900/90 border-2 backdrop-blur-2xl transition-all duration-200 preserve-3d overflow-hidden ${
              logoIsHovered 
                ? 'border-cyan-300 shadow-[0_0_80px_rgba(6,182,212,0.85)]' 
                : 'border-cyan-400/70 shadow-[0_0_50px_rgba(6,182,212,0.5)] animate-logo-3d'
            }`}
            style={{
              transform: logoIsHovered 
                ? `perspective(1000px) rotateX(${logoRotate.x}deg) rotateY(${logoRotate.y}deg) scale3d(1.08, 1.08, 1.08)`
                : undefined,
            }}
          >
            {/* ⚡ CONTINUOUS & HOVER LIGHT BEAM SWEEP (FEIXE DE LUZ) OVER LOGO */}
            <div className="absolute -inset-full pointer-events-none z-20">
              <div className="w-1/2 h-[300%] bg-gradient-to-r from-transparent via-cyan-100/50 via-white/70 to-transparent transform -rotate-45 animate-shine-beam" />
            </div>

            {/* 💡 Dynamic Mouse Position Light Beam Glare */}
            {logoIsHovered && (
              <div 
                className="absolute inset-0 pointer-events-none z-10 transition-opacity duration-300"
                style={{
                  background: `radial-gradient(350px circle at ${logoLightPos.x}% ${logoLightPos.y}%, rgba(255, 255, 255, 0.28), transparent 70%)`
                }}
              />
            )}

            {/* Logo Image */}
            <img 
              src={logoUrl} 
              alt="Logo Grupo Prever" 
              className="h-24 sm:h-36 md:h-44 w-auto mx-auto object-contain filter drop-shadow-[0_0_30px_rgba(6,182,212,0.9)] animate-logo-glow relative z-10"
            />
          </div>
        </div>

        {/* Title & Headline */}
        <div className="space-y-3 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-extrabold tracking-wider uppercase shadow-[0_0_15px_rgba(6,182,212,0.3)] backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-spin-slow" />
            <span>Sistema Inteligente de Governança de Férias CLT</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight leading-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-cyan-300">
            Portal Executivo Grupo Prever
          </h1>

          <p className="text-sm sm:text-base font-medium text-slate-300 leading-relaxed max-w-2xl mx-auto">
            Governança de pessoas, acompanhamento em tempo real do cronograma de concessões e mitigação preditiva de passivos trabalhistas.
          </p>
        </div>

        {/* 🎯 MAIN ACTION BUTTONS WITH 3D TILT & LIGHT BEAM SWEEPS */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-lg">
          
          {/* Main Primary Action Button */}
          <button
            onClick={() => setActiveTab('kpis_executivos')}
            className="group relative w-full sm:w-auto px-8 py-4.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 text-white font-extrabold text-base shadow-[0_0_35px_rgba(6,182,212,0.5)] hover:shadow-[0_0_65px_rgba(6,182,212,0.9)] hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center gap-3 cursor-pointer overflow-hidden border border-cyan-300/60"
          >
            {/* ⚡ CONTINUOUS & HOVER LIGHT BEAM OVER BUTTON */}
            <span className="absolute -inset-full pointer-events-none z-10">
              <span className="block w-1/2 h-[300%] bg-gradient-to-r from-transparent via-white/60 to-transparent transform -rotate-45 animate-shine-beam" />
            </span>

            <Sparkles className="w-5 h-5 text-cyan-200 relative z-20 animate-pulse" />
            <span className="relative z-20">Acessar KPIs Executivos</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform text-cyan-200 relative z-20" />
          </button>

          {/* Secondary Action Button */}
          <button
            onClick={() => setActiveTab('dashboard')}
            className="group relative w-full sm:w-auto px-6 py-4.5 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-slate-200 font-bold text-sm border border-slate-700/80 hover:border-cyan-500/70 backdrop-blur-md transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2 cursor-pointer shadow-lg overflow-hidden"
          >
            {/* Light beam sweep on hover */}
            <span className="absolute -inset-full pointer-events-none z-10">
              <span className="block w-1/2 h-[300%] bg-gradient-to-r from-transparent via-cyan-200/40 to-transparent transform -rotate-45 animate-shine-beam" />
            </span>

            <BarChart3 className="w-4 h-4 text-cyan-400 relative z-20" />
            <span className="relative z-20">Dashboard</span>
          </button>
        </div>

        {/* 🔮 SLEEK 3D INTERACTIVE NAVIGATION CARDS WITH LIGHT BEAM SWEEPS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 w-full pt-4">
          
          {/* Card 1: Farol Férias */}
          <TiltCard onClick={() => setActiveTab('farol_ferias')} accentColor="amber">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-950/80 border border-amber-500/40 text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform shadow-md">
                <CalendarRange className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-white group-hover:text-amber-300 flex items-center justify-between">
                  <span>Farol Férias</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-amber-400" />
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Demonstrativo anual por mês (JAN-DEZ) com controle visual e relatórios em PDF.
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold text-amber-400 flex items-center gap-1 group-hover:underline pt-2">
              Abrir Farol Férias →
            </span>
          </TiltCard>

          {/* Card 2: Dashboard */}
          <TiltCard onClick={() => setActiveTab('dashboard')} accentColor="cyan">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-400 flex items-center justify-center group-hover:scale-110 transition-transform shadow-md">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-white group-hover:text-cyan-300 flex items-center justify-between">
                  <span>Dashboard Principal</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-cyan-400" />
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Gráficos de distribuição por CNPJ e indicadores de prazos CLT.
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold text-cyan-400 flex items-center gap-1 group-hover:underline pt-2">
              Abrir Gráficos →
            </span>
          </TiltCard>

          {/* Card 2: Base Detalhada */}
          <TiltCard onClick={() => setActiveTab('detailed_base')} accentColor="blue">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-950/80 border border-blue-500/40 text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform shadow-md">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-white group-hover:text-blue-300 flex items-center justify-between">
                  <span>Base Detalhada</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-blue-400" />
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Tabela oficial de 17 colunas com seleção e filtros avançados.
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold text-blue-400 flex items-center gap-1 group-hover:underline pt-2">
              Ver Tabela →
            </span>
          </TiltCard>

          {/* Card 3: Relatórios PDF */}
          <TiltCard onClick={() => setActiveTab('reports')} accentColor="emerald">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform shadow-md">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-white group-hover:text-emerald-300 flex items-center justify-between">
                  <span>Relatórios PDF</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-emerald-400" />
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Emissão formal de aviso de férias e documentos de auditoria.
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1 group-hover:underline pt-2">
              Emitir Documentos →
            </span>
          </TiltCard>

          {/* Card 4: Configurações & Extração */}
          <TiltCard onClick={() => setActiveTab('settings')} accentColor="purple">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-950/80 border border-purple-500/40 text-purple-400 flex items-center justify-center group-hover:scale-110 transition-transform shadow-md">
                <Settings className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-white group-hover:text-purple-300 flex items-center justify-between">
                  <span>Extração & Configs</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-purple-400" />
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Extração automática de relatórios em PDF com IA Gemini e ajuste da marca.
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold text-purple-400 flex items-center gap-1 group-hover:underline pt-2">
              Acessar Módulo →
            </span>
          </TiltCard>

        </div>

      </main>

      {/* 📊 FLOATING MINI KPI PILLS FOOTER BAR */}
      <footer className="relative z-10 p-4 sm:p-6 border-t border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-around gap-4 text-center">
          
          <div className="flex items-center gap-2.5 px-4 py-2 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
            <Users className="w-4 h-4 text-cyan-400" />
            <span className="text-slate-400 font-medium">Vidas Monitoradas:</span>
            <span className="font-black text-white text-sm">{stats.totalColaboradores}</span>
          </div>

          <div className="flex items-center gap-2.5 px-4 py-2 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-slate-400 font-medium">Aderência CLT:</span>
            <span className="font-black text-emerald-400 text-sm">{complianceRate}%</span>
          </div>

          <div className="flex items-center gap-2.5 px-4 py-2 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
            <Calendar className="w-4 h-4 text-blue-400" />
            <span className="text-slate-400 font-medium">Férias Ativas:</span>
            <span className="font-black text-blue-400 text-sm">{stats.feriasAtivas}</span>
          </div>

          <div className="flex items-center gap-2.5 px-4 py-2 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span className="text-slate-400 font-medium">Alertas CLT:</span>
            <span className={`font-black text-sm ${criticalCount > 0 ? 'text-amber-400' : 'text-slate-300'}`}>
              {criticalCount}
            </span>
          </div>

        </div>
      </footer>

    </div>
  );
};
