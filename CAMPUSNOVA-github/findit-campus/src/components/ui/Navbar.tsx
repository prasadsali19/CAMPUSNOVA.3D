import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Compass,
  Flame,
  Info,
  LayoutDashboard,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { ViewMode } from '../../types/campus';

interface NavbarProps {
  viewMode?: ViewMode;
  onToggleViewMode?: (mode: ViewMode) => void;
  onStartReport?: () => void;
  onExploreCampus?: () => void;
  showViewSwitch?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  viewMode = 'normal',
  onToggleViewMode,
  onStartReport,
  onExploreCampus,
  showViewSwitch = false,
}) => {
  const location = useLocation();
  const navigate = useNavigate();

  const isHome = location.pathname === '/';
  const isDashboard = location.pathname === '/dashboard';
  const isAbout = location.pathname === '/about';

  const handleNavExplore = () => {
    if (!isHome) {
      navigate('/?explore=1');
    } else {
      onExploreCampus?.();
    }
  };

  const handleNavReport = () => {
    if (!isHome) {
      navigate('/?explore=1&report=1');
    } else {
      onStartReport?.();
    }
  };

  const handleNavHeatmap = () => {
    if (!isHome) {
      navigate('/?explore=1&heatmap=1');
    } else {
      onToggleViewMode?.(viewMode === 'heatmap' ? 'normal' : 'heatmap');
    }
  };

  return (
    <>
      {/* Top Floating Bar */}
      <header className="fixed top-4 left-4 right-4 z-40 flex items-center justify-between gap-2 pointer-events-none">
        {/* Brand Logo */}
        <Link
          to="/"
          className="pointer-events-auto shrink-0 flex items-center gap-2.5 px-3.5 py-2 rounded-2xl glass-panel hover:border-cyan-400/40 transition-all group"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-cyanGlow group-hover:scale-105 transition-transform shrink-0">
            <MapPin className="w-4 h-4 text-slate-950 stroke-[2.5]" />
          </div>
          <div className="leading-tight whitespace-nowrap">
            <div className="font-display font-bold text-base tracking-tight text-white">
              FindIt <span className="text-cyan-400">Campus</span>
            </div>
            <div className="text-[10px] text-slate-400 hidden lg:block">
              DYPCOE Varale, Pune
            </div>
          </div>
        </Link>

        {/* Center Floating Glass Pill Navigation (Desktop) */}
        <nav className="pointer-events-auto hidden md:flex items-center gap-1 px-2 py-1.5 rounded-full glass-panel whitespace-nowrap">
          <button
            type="button"
            onClick={handleNavExplore}
            className={`flex items-center gap-1.5 px-3 lg:px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
              isHome && viewMode === 'normal'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/35'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            Explore Campus
          </button>

          <button
            type="button"
            onClick={handleNavReport}
            className="flex items-center gap-1.5 px-3 lg:px-4 py-1.5 rounded-full text-xs font-medium text-slate-300 hover:text-orange-300 hover:bg-orange-500/10 transition-all"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-orange-400" />
            Report Issue
          </button>

          <button
            type="button"
            onClick={handleNavHeatmap}
            className={`flex items-center gap-1.5 px-3 lg:px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
              isHome && viewMode === 'heatmap'
                ? 'bg-orange-500/20 text-orange-300 border border-orange-400/40'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            Issue Heatmap
          </button>

          <Link
            to="/dashboard"
            className={`flex items-center gap-1.5 px-3 lg:px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
              isDashboard
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/35'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            Dashboard
          </Link>

          <Link
            to="/about"
            className={`flex items-center gap-1.5 px-3 lg:px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
              isAbout
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/35'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            About
          </Link>
        </nav>

        {/* Right Controls: Normal/Heatmap Toggle + Admin Badge */}
        <div className="pointer-events-auto shrink-0 flex items-center gap-2 whitespace-nowrap">
          {showViewSwitch && onToggleViewMode && (
            <div className="flex items-center p-1 rounded-full glass-panel">
              <button
                type="button"
                onClick={() => onToggleViewMode('normal')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  viewMode === 'normal'
                    ? 'bg-cyan-500 text-slate-950 font-semibold shadow-cyanGlow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Normal View
              </button>
              <button
                type="button"
                onClick={() => onToggleViewMode('heatmap')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  viewMode === 'heatmap'
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Heatmap View
              </button>
            </div>
          )}

          <Link
            to="/dashboard"
            title="Admin Analytics Dashboard"
            className="w-9 h-9 rounded-full glass-panel flex items-center justify-center text-cyan-300 hover:border-cyan-400/50 transition-all"
          >
            <ShieldCheck className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav className="fixed bottom-3 left-3 right-3 z-40 md:hidden glass-panel rounded-2xl px-2 py-1.5 flex items-center justify-around">
        <button
          type="button"
          onClick={handleNavExplore}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] ${
            isHome && viewMode === 'normal' ? 'text-cyan-400' : 'text-slate-400'
          }`}
        >
          <Compass className="w-4 h-4" />
          Explore
        </button>
        <button
          type="button"
          onClick={handleNavReport}
          className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] text-orange-400"
        >
          <AlertTriangle className="w-4 h-4" />
          Report
        </button>
        <button
          type="button"
          onClick={handleNavHeatmap}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] ${
            isHome && viewMode === 'heatmap' ? 'text-orange-400' : 'text-slate-400'
          }`}
        >
          <Flame className="w-4 h-4" />
          Heatmap
        </button>
        <Link
          to="/dashboard"
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] ${
            isDashboard ? 'text-cyan-400' : 'text-slate-400'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          Dashboard
        </Link>
        <Link
          to="/about"
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] ${
            isAbout ? 'text-cyan-400' : 'text-slate-400'
          }`}
        >
          <Info className="w-4 h-4" />
          About
        </Link>
      </nav>
    </>
  );
};
