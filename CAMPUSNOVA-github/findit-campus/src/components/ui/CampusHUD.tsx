import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Building2,
  CloudRain,
  Compass,
  Cpu,
  Crosshair,
  DoorOpen,
  Flame,
  Lock,
  MapPin,
  Moon,
  Mouse,
  Play,
  Sparkles,
  Sun,
  Sunset,
  X,
} from 'lucide-react';
import {
  CampusBuilding,
  CampusIssue,
  ClimateMode,
  DepartmentRoom,
  HeatmapCluster,
  InteriorDepartmentId,
  SEVERITY_COLORS,
  STATUS_COLORS,
  ViewMode,
} from '../../types/campus';
import { MAIN_BUILDING_DEPARTMENTS } from '../../data/campusLayout';

/* 1. Dark Cinematic Loading Screen */
export const CinematicLoader: React.FC<{ progress: number }> = ({ progress }) => {
  const logoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logoRef.current) {
      gsap.fromTo(
        logoRef.current,
        { opacity: 0, scale: 0.9, y: 12 },
        { opacity: 1, scale: 1, y: 0, duration: 0.7, ease: 'power3.out' }
      );
    }
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-[#050810] flex flex-col items-center justify-center px-6">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.12)_0%,transparent_65%)] pointer-events-none" />
      <div ref={logoRef} className="relative flex flex-col items-center text-center">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-[0_0_50px_rgba(6,182,212,0.45)] mb-6">
          <MapPin className="w-10 h-10 text-slate-950 stroke-[2.5]" />
        </div>
        <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-white">
          FindIt <span className="text-cyan-400">Campus</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-2 tracking-wide uppercase">
          Dr. D. Y. Patil College of Engineering, Pune • Varale
        </p>

        <div className="w-64 h-1.5 rounded-full bg-slate-800/90 mt-8 overflow-hidden border border-white/10">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-2.5 text-[11px] font-mono text-cyan-300/80">
          Initializing 3D Campus Environment... {progress}%
        </div>
      </div>
    </div>
  );
};

/* 2. College Gate Hero Overlay */
export const GateHeroOverlay: React.FC<{
  onExplore: () => void;
  totalIssues: number;
}> = ({ onExplore, totalIssues }) => {
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (heroRef.current) {
      gsap.fromTo(
        heroRef.current.children,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out', delay: 0.25 }
      );
    }
  }, []);

  return (
    <div className="fixed inset-0 z-30 pointer-events-none flex flex-col justify-between p-6 sm:p-12 bg-gradient-to-r from-[#060a11]/75 via-[#060a11]/20 to-transparent">
      <div className="h-14" />

      <div ref={heroRef} className="max-w-xl pointer-events-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 text-xs font-medium mb-4 backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5" />
          Interactive 3D Smart Campus • {totalIssues} Live Issues Tracked
        </div>

        <h1 className="font-display font-bold text-4xl sm:text-6xl tracking-tight text-white leading-[1.05] drop-shadow-2xl">
          FindIt <span className="text-cyan-400">Campus</span>
        </h1>
        <p className="font-display text-lg sm:text-2xl text-slate-200 font-semibold mt-2.5">
          Explore. Report. Improve.
        </p>
        <p className="text-sm sm:text-base text-slate-300/90 mt-2 max-w-md leading-relaxed">
          Dr. D. Y. Patil College of Engineering, Pune (Varale) — Provisional 3D campus
          twin for reporting issues and analyzing maintenance hotspots.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExplore}
            className="group px-7 py-3.5 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 font-display font-bold text-sm sm:text-base flex items-center gap-2.5 shadow-[0_0_32px_rgba(34,211,238,0.45)] hover:scale-[1.03] active:scale-[0.98] transition-all"
          >
            <Play className="w-4 h-4 fill-slate-950" />
            EXPLORE CAMPUS
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </button>
        </div>
      </div>

      {/* Bottom Drag Hint */}
      <div className="flex items-center justify-center">
        <div className="glass-panel px-4 py-2 rounded-full flex items-center gap-2 text-xs text-slate-300">
          <Mouse className="w-3.5 h-3.5 text-cyan-400" />
          Drag to look around gate • Click Explore Campus to enter
        </div>
      </div>
    </div>
  );
};

/* 3. Building Information Card */
export const BuildingInfoPanel: React.FC<{
  building: CampusBuilding;
  issueCount: number;
  onExploreBuilding: () => void;
  onEnterDepartment: (deptId: InteriorDepartmentId) => void;
  onReportHere: () => void;
  onClose: () => void;
}> = ({
  building,
  issueCount,
  onExploreBuilding,
  onEnterDepartment,
  onReportHere,
  onClose,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (panelRef.current) {
      gsap.fromTo(
        panelRef.current,
        { opacity: 0, y: 16, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'power3.out' }
      );
    }
  }, [building.id]);

  const showDepartments = building.id === 'main-building' || building.id === 'library';

  return (
    <div
      ref={panelRef}
      className="fixed bottom-20 sm:bottom-8 left-1/2 -translate-x-1/2 sm:left-auto sm:right-6 sm:translate-x-0 sm:bottom-24 z-30 w-[92vw] max-w-sm glass-panel-bright rounded-2xl p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center border border-white/15 shrink-0"
            style={{ backgroundColor: `${building.accentColor}22` }}
          >
            <Building2 className="w-5 h-5" style={{ color: building.accentColor }} />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-white leading-tight">
              {building.name}
            </h3>
            <p className="text-[11px] text-cyan-300 mt-0.5">{building.zoneLabel}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-slate-400 hover:text-white p-1"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-xs text-slate-300 mt-3 leading-relaxed">{building.description}</p>

      {showDepartments && (
        <div className="mt-3 pt-3 border-t border-white/10">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300 mb-2 flex items-center gap-1.5">
            <DoorOpen className="w-3.5 h-3.5" />
            Explore Inside Departments
          </div>
          <div className="grid grid-cols-2 gap-2">
            {MAIN_BUILDING_DEPARTMENTS.filter((d) =>
              building.id === 'library' ? d.id === 'library-section' : true
            ).map((dept) => (
              <button
                key={dept.id}
                type="button"
                onClick={() => onEnterDepartment(dept.id)}
                className="px-2.5 py-2 rounded-xl bg-slate-900/85 hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-400/45 text-left transition group"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white group-hover:text-cyan-200">
                  {dept.kind === 'library' ? (
                    <BookOpen className="w-3.5 h-3.5 shrink-0" style={{ color: dept.accentColor }} />
                  ) : (
                    <Cpu className="w-3.5 h-3.5 shrink-0" style={{ color: dept.accentColor }} />
                  )}
                  <span className="truncate">{dept.shortName}</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                  {dept.roomCode} • Enter →
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-3 px-3 py-2 rounded-xl bg-slate-900/75 border border-white/10 flex items-center justify-between text-xs">
        <span className="text-slate-400">Issues Reported</span>
        <span className="font-display font-bold text-sm text-orange-400">{issueCount}</span>
      </div>

      <div className="mt-3.5 flex gap-2">
        <button
          type="button"
          onClick={onExploreBuilding}
          className="flex-1 py-2 px-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs flex items-center justify-center gap-1.5 transition"
        >
          <Compass className="w-3.5 h-3.5" />
          Explore →
        </button>
        <button
          type="button"
          onClick={onReportHere}
          className="py-2 px-3 rounded-xl bg-orange-500/20 hover:bg-orange-500/30 border border-orange-400/40 text-orange-300 font-semibold text-xs flex items-center gap-1.5 transition"
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          Report
        </button>
      </div>
    </div>
  );
};

/* 4. Selected 3D Issue Marker Popover */
export const IssueDetailPanel: React.FC<{
  issue: CampusIssue;
  onClose: () => void;
}> = ({ issue, onClose }) => (
  <div className="fixed bottom-20 sm:bottom-24 right-4 sm:right-6 z-30 w-[92vw] max-w-sm glass-panel-bright rounded-2xl p-4">
    <div className="flex items-start justify-between gap-2">
      <div className="flex items-center gap-2 flex-wrap">
        <span
          className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase text-slate-950"
          style={{ backgroundColor: SEVERITY_COLORS[issue.severity] }}
        >
          {issue.severity}
        </span>
        <span
          className="px-2 py-0.5 rounded-full text-[10px] font-semibold border"
          style={{
            color: STATUS_COLORS[issue.status],
            borderColor: `${STATUS_COLORS[issue.status]}66`,
            backgroundColor: `${STATUS_COLORS[issue.status]}18`,
          }}
        >
          {issue.status}
        </span>
        <span className="text-[10px] font-mono text-slate-400">{issue.id}</span>
      </div>
      <button type="button" onClick={onClose} className="text-slate-400 hover:text-white">
        <X className="w-4 h-4" />
      </button>
    </div>

    <h3 className="font-display font-bold text-sm text-white mt-2.5">{issue.title}</h3>
    <div className="text-[11px] text-cyan-300 mt-0.5">
      {issue.category} • {issue.locationName}
    </div>

    {issue.imageUrl && (
      <img
        src={issue.imageUrl}
        alt={issue.title}
        className="mt-2.5 w-full h-32 object-cover rounded-xl border border-white/10"
      />
    )}

    <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">{issue.description}</p>
    <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
      <span>By {issue.reporterName}</span>
      <span>{new Date(issue.createdAt).toLocaleDateString()}</span>
    </div>
  </div>
);

/* 5. Heatmap Leaderboard & Selected Cluster Panel */
export const HeatmapOverlayPanel: React.FC<{
  clusters: HeatmapCluster[];
  selectedCluster: HeatmapCluster | null;
  onFocusCluster: (cluster: HeatmapCluster) => void;
  onCloseCluster: () => void;
}> = ({ clusters, selectedCluster, onFocusCluster, onCloseCluster }) => {
  const topCluster = clusters[0];

  return (
    <div className="fixed top-20 right-4 z-30 w-72 space-y-3 hidden sm:block">
      {/* Most Reported Locations Card */}
      <div className="glass-panel-bright rounded-2xl p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-orange-300 uppercase tracking-wider mb-3">
          <Flame className="w-4 h-4 text-orange-400" />
          Most Reported Locations
        </div>

        <div className="space-y-2">
          {clusters.slice(0, 5).map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onFocusCluster(c)}
              className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs transition ${
                selectedCluster?.id === c.id
                  ? 'bg-cyan-500/20 border border-cyan-400/50 text-white'
                  : 'bg-white/5 hover:bg-white/10 text-slate-200 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <span className="w-5 h-5 rounded-md bg-slate-800 text-[10px] font-bold flex items-center justify-center text-cyan-300">
                  {idx + 1}
                </span>
                <span className="truncate">{c.locationName}</span>
              </div>
              <span className="font-mono font-bold text-orange-300 ml-2">{c.count}</span>
            </button>
          ))}
        </div>

        <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-400">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500" /> Low
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-yellow-500" /> Med
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-orange-500" /> High
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500" /> Critical
          </span>
        </div>

        {topCluster && (
          <button
            type="button"
            onClick={() => onFocusCluster(topCluster)}
            className="mt-3 w-full py-2 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold text-xs hover:opacity-95 transition"
          >
            Focus #1 Hotspot ({topCluster.locationName})
          </button>
        )}
      </div>

      {/* Selected Hotspot Breakdown: Categories + Severity Distribution */}
      {selectedCluster && (
        <div className="glass-panel-bright rounded-2xl p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="font-display font-bold text-sm text-white leading-tight">
                {selectedCluster.locationName}
              </div>
              <div className="text-[11px] text-cyan-300 mt-0.5">
                {selectedCluster.count} Total Reported Issues
              </div>
            </div>
            <button
              type="button"
              onClick={onCloseCluster}
              className="text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Severity Distribution */}
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
              Severity Distribution
            </div>
            <div className="grid grid-cols-4 gap-1 text-[10px]">
              {(['Critical', 'High', 'Medium', 'Low'] as const).map((sev) => {
                const count = selectedCluster.issues.filter((i) => i.severity === sev).length;
                return (
                  <div
                    key={sev}
                    className="px-1.5 py-1 rounded-lg bg-slate-900/80 border border-white/10 text-center"
                  >
                    <div className="font-bold" style={{ color: SEVERITY_COLORS[sev] }}>
                      {count}
                    </div>
                    <div className="text-[9px] text-slate-400 truncate">{sev}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Issue Categories */}
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
              Issue Categories
            </div>
            <div className="flex flex-wrap gap-1">
              {Object.entries(
                selectedCluster.issues.reduce<Record<string, number>>((acc, item) => {
                  acc[item.category] = (acc[item.category] ?? 0) + 1;
                  return acc;
                }, {})
              ).map(([cat, count]) => (
                <span
                  key={cat}
                  className="px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-[10px] text-cyan-200"
                >
                  {cat}: {count}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
            {selectedCluster.issues.map((iss) => (
              <div
                key={iss.id}
                className="px-2.5 py-1.5 rounded-lg bg-slate-900/75 border border-white/10 text-[11px]"
              >
                <div className="font-medium text-slate-200 truncate">{iss.title}</div>
                <div className="text-[10px] text-slate-400">
                  {iss.category} • {iss.severity} • {iss.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/* 6. Exploration Controls Legend & Floating Report Button */
export const ExplorationControlsHUD: React.FC<{
  viewMode: ViewMode;
  pointerLocked: boolean;
  isReportingMode: boolean;
  onTogglePointerLock: () => void;
  onToggleReporting: () => void;
}> = ({
  viewMode,
  pointerLocked,
  isReportingMode,
  onTogglePointerLock,
  onToggleReporting,
}) => (
  <>
    {/* Reporting Mode Instruction Banner */}
    {isReportingMode && (
      <div className="fixed top-20 left-1/2 -translate-x-1/2 z-30 glass-panel-bright px-5 py-2.5 rounded-full flex items-center gap-3 border-orange-400/50">
        <Crosshair className="w-4 h-4 text-cyan-400 animate-spin" />
        <span className="text-xs sm:text-sm font-medium text-white">
          Click anywhere on the 3D campus ground to place your issue marker
        </span>
        <button
          type="button"
          onClick={onToggleReporting}
          className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[11px] text-slate-200"
        >
          Cancel (Esc)
        </button>
      </div>
    )}

    {/* Controls Hint (Bottom Left) */}
    <div className="fixed bottom-5 left-4 z-30 hidden md:flex items-center gap-3 glass-panel px-4 py-2.5 rounded-2xl text-[11px] text-slate-300">
      <div className="flex items-center gap-1">
        <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-white/15 font-mono text-[10px]">
          WASD
        </kbd>
        <span>/ Arrows Move</span>
      </div>
      <span className="text-slate-600">•</span>
      <div>Drag or Lock Mouse Look</div>
      <span className="text-slate-600">•</span>
      <div>Scroll Zoom</div>
      {viewMode === 'normal' && (
        <>
          <span className="text-slate-600">•</span>
          <button
            id="fps-lock-trigger"
            type="button"
            onClick={onTogglePointerLock}
            className={`px-2 py-0.5 rounded-lg flex items-center gap-1 border transition ${
              pointerLocked
                ? 'bg-cyan-500/25 border-cyan-400/50 text-cyan-200'
                : 'bg-white/5 border-white/15 text-slate-200 hover:bg-white/10'
            }`}
          >
            <Lock className="w-3 h-3" />
            {pointerLocked ? 'FPS Locked (Esc)' : 'FPS Walk Mode'}
          </button>
        </>
      )}
    </div>

    {/* Floating REPORT A PROBLEM CTA (Bottom Right) */}
    <button
      type="button"
      onClick={onToggleReporting}
      className={`fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-30 px-5 py-3.5 rounded-2xl font-display font-bold text-xs sm:text-sm flex items-center gap-2.5 transition-all shadow-2xl ${
        isReportingMode
          ? 'bg-orange-500 text-slate-950 shadow-[0_0_28px_rgba(249,115,22,0.55)]'
          : 'glass-panel-bright border-cyan-400/45 text-white hover:border-cyan-300 hover:scale-[1.03]'
      }`}
    >
      <AlertTriangle className={`w-4 h-4 ${isReportingMode ? 'text-slate-950' : 'text-orange-400'}`} />
      {isReportingMode ? 'CANCEL PLACEMENT' : 'REPORT A PROBLEM'}
    </button>
  </>
);

/* 7. Climate & Atmosphere Switcher Pill */
export const ClimateSwitcher: React.FC<{
  climate: ClimateMode;
  onChangeClimate: (c: ClimateMode) => void;
}> = ({ climate, onChangeClimate }) => {
  const options: { id: ClimateMode; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'sunny', label: 'Clear', icon: Sun },
    { id: 'sunset', label: 'Sunset', icon: Sunset },
    { id: 'monsoon', label: 'Monsoon', icon: CloudRain },
    { id: 'night', label: 'Night', icon: Moon },
  ];

  return (
    <div className="fixed bottom-20 left-4 sm:bottom-auto sm:top-[274px] sm:left-4 z-30 glass-panel rounded-2xl p-1.5 sm:w-[176px] grid grid-cols-4 sm:grid-cols-2 gap-1">
      {options.map((opt) => {
        const active = climate === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChangeClimate(opt.id)}
            className={`px-2 py-1.5 rounded-xl text-[11px] font-medium flex items-center justify-center gap-1 transition-all ${
              active
                ? 'bg-cyan-500 text-slate-950 font-semibold shadow-cyanGlow'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <opt.icon className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
};

/* 8. Inside Building / Department Interior HUD */
export const InteriorRoomHUD: React.FC<{
  department: DepartmentRoom;
  isReportingMode: boolean;
  onSelectDepartment: (deptId: InteriorDepartmentId) => void;
  onToggleReporting: () => void;
  onExitRoom: () => void;
}> = ({
  department,
  isReportingMode,
  onSelectDepartment,
  onToggleReporting,
  onExitRoom,
}) => (
  <>
    {/* Top-Left Room Info + Exit */}
    <div className="fixed top-20 left-4 z-30 max-w-sm glass-panel-bright rounded-2xl p-4">
      <div className="flex items-center justify-between gap-2">
        <span
          className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase text-slate-950"
          style={{ backgroundColor: department.accentColor }}
        >
          {department.roomCode}
        </span>
        <button
          type="button"
          onClick={onExitRoom}
          className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white flex items-center gap-1 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Exit to Campus
        </button>
      </div>

      <h3 className="font-display font-bold text-base text-white mt-2">
        {department.name}
      </h3>
      <p className="text-[11px] text-cyan-300">{department.floor}</p>
      <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
        {department.description}
      </p>

      {/* Switch between Library / AIML / AIDS / CE */}
      <div className="mt-3 pt-2.5 border-t border-white/10 flex flex-wrap gap-1.5">
        {MAIN_BUILDING_DEPARTMENTS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => onSelectDepartment(d.id)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition ${
              d.id === department.id
                ? 'bg-cyan-500 text-slate-950 font-semibold'
                : 'bg-slate-900/80 text-slate-300 hover:bg-white/10'
            }`}
          >
            {d.shortName}
          </button>
        ))}
      </div>
    </div>

    {/* Reporting Banner Inside Room */}
    {isReportingMode && (
      <div className="fixed top-20 left-1/2 -translate-x-1/2 z-30 glass-panel-bright px-5 py-2.5 rounded-full flex items-center gap-3 border-orange-400/50">
        <Crosshair className="w-4 h-4 text-cyan-400 animate-spin" />
        <span className="text-xs sm:text-sm font-medium text-white">
          Click anywhere on the {department.shortName} floor to report an indoor issue
        </span>
      </div>
    )}

    {/* Bottom Controls & Report CTA */}
    <div className="fixed bottom-5 left-4 z-30 hidden md:flex items-center gap-3 glass-panel px-4 py-2.5 rounded-2xl text-[11px] text-slate-300">
      <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-white/15 font-mono text-[10px]">
        WASD
      </kbd>
      <span>Walk Inside Room</span>
      <span className="text-slate-600">•</span>
      <span>Drag Mouse to Look Around</span>
    </div>

    <button
      type="button"
      onClick={onToggleReporting}
      className={`fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-30 px-5 py-3.5 rounded-2xl font-display font-bold text-xs sm:text-sm flex items-center gap-2.5 transition-all shadow-2xl ${
        isReportingMode
          ? 'bg-orange-500 text-slate-950'
          : 'glass-panel-bright border-cyan-400/45 text-white hover:border-cyan-300'
      }`}
    >
      <AlertTriangle className={`w-4 h-4 ${isReportingMode ? 'text-slate-950' : 'text-orange-400'}`} />
      {isReportingMode ? 'CANCEL' : `REPORT IN ${department.shortName.toUpperCase()}`}
    </button>
  </>
);

/* 9. Proximity Interaction Prompt ("Press E to Explore") */
export const ProximityExplorePrompt: React.FC<{
  building: CampusBuilding;
  onExplore: () => void;
}> = ({ building, onExplore }) => (
  <button
    type="button"
    onClick={onExplore}
    className="fixed bottom-24 md:bottom-20 left-1/2 -translate-x-1/2 z-30 glass-panel-bright px-4 py-2 rounded-full flex items-center gap-2.5 text-xs font-medium text-white hover:scale-105 transition shadow-cyanGlow"
  >
    <kbd className="px-2 py-0.5 rounded-md bg-cyan-500 text-slate-950 font-mono font-bold text-[11px]">
      E
    </kbd>
    <span>
      Press <strong className="text-cyan-300">E</strong> to Explore{' '}
      <span className="text-slate-300">• {building.shortName}</span>
    </span>
  </button>
);

/* 10. Mobile Touch Virtual Movement Pad */
export const MobileVirtualControls: React.FC<{
  virtualMoveRef: React.MutableRefObject<{ forward: number; strafe: number }>;
}> = ({ virtualMoveRef }) => {
  const setMove = (forward: number, strafe: number) => {
    virtualMoveRef.current.forward = forward;
    virtualMoveRef.current.strafe = strafe;
  };
  const stop = () => setMove(0, 0);

  return (
    <div className="fixed bottom-32 left-4 z-30 md:hidden glass-panel rounded-2xl p-1.5 grid grid-cols-3 gap-1 w-28 select-none touch-none">
      <div />
      <button
        type="button"
        aria-label="Move Forward"
        onPointerDown={() => setMove(1, 0)}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        className="h-8 rounded-lg bg-white/10 active:bg-cyan-500 active:text-slate-950 flex items-center justify-center text-white"
      >
        <ArrowUp className="w-4 h-4" />
      </button>
      <div />
      <button
        type="button"
        aria-label="Move Left"
        onPointerDown={() => setMove(0, -1)}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        className="h-8 rounded-lg bg-white/10 active:bg-cyan-500 active:text-slate-950 flex items-center justify-center text-white"
      >
        <ArrowLeft className="w-4 h-4" />
      </button>
      <button
        type="button"
        aria-label="Move Backward"
        onPointerDown={() => setMove(-1, 0)}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        className="h-8 rounded-lg bg-white/10 active:bg-cyan-500 active:text-slate-950 flex items-center justify-center text-white"
      >
        <ArrowDown className="w-4 h-4" />
      </button>
      <button
        type="button"
        aria-label="Move Right"
        onPointerDown={() => setMove(0, 1)}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        className="h-8 rounded-lg bg-white/10 active:bg-cyan-500 active:text-slate-950 flex items-center justify-center text-white"
      >
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
};
