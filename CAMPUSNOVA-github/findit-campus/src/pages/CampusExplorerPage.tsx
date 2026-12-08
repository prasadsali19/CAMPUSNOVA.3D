import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useSearchParams } from 'react-router-dom';
import { CampusCanvas } from '../components/campus3d/CampusCanvas';
import { CameraTargetCommand } from '../components/campus3d/CameraRig';
import { Navbar } from '../components/ui/Navbar';
import { Minimap } from '../components/ui/Minimap';
import { ReportModal, SuccessToastModal } from '../components/ui/ReportModal';
import {
  BuildingInfoPanel,
  CinematicLoader,
  ClimateSwitcher,
  ExplorationControlsHUD,
  GateHeroOverlay,
  HeatmapOverlayPanel,
  InteriorRoomHUD,
  IssueDetailPanel,
  MobileVirtualControls,
  ProximityExplorePrompt,
} from '../components/ui/CampusHUD';
import { useCampus, NewIssueInput } from '../context/CampusContext';
import {
  CAMPUS_BUILDINGS,
  detectNearestLocation,
  MAIN_BUILDING_DEPARTMENTS,
} from '../data/campusLayout';
import {
  CampusBuilding,
  CampusIssue,
  ClimateMode,
  DepartmentRoom,
  ExperiencePhase,
  HeatmapCluster,
  InteriorDepartmentId,
  ViewMode,
} from '../types/campus';

export const CampusExplorerPage: React.FC = () => {
  const { issues, heatmapClusters, addIssue } = useCampus();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialExplore = searchParams.get('explore') === '1';
  const [phase, setPhase] = useState<ExperiencePhase>(initialExplore ? 'explore' : 'loading');
  const [loadProgress, setLoadProgress] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>(
    searchParams.get('heatmap') === '1' ? 'heatmap' : 'normal'
  );
  const [climate, setClimate] = useState<ClimateMode>('sunny');
  const [activeDepartment, setActiveDepartment] = useState<DepartmentRoom | null>(null);

  const [selectedBuilding, setSelectedBuilding] = useState<CampusBuilding | null>(null);
  const [selectedIssue, setSelectedIssue] = useState<CampusIssue | null>(null);
  const [selectedCluster, setSelectedCluster] = useState<HeatmapCluster | null>(null);

  const [isReportingMode, setIsReportingMode] = useState(
    searchParams.get('report') === '1'
  );
  const [hoverPoint, setHoverPoint] = useState<THREE.Vector3 | null>(null);
  const [pendingPin, setPendingPin] = useState<[number, number, number] | null>(null);
  const [submittedBanner, setSubmittedBanner] = useState<CampusIssue | null>(null);

  const [pointerLocked, setPointerLocked] = useState(false);
  const [cameraCommand, setCameraCommand] = useState<CameraTargetCommand | null>(null);
  const [pose, setPose] = useState({ x: 0, z: 95, yaw: 0 });
  const virtualMoveRef = useRef({ forward: 0, strafe: 0 });

  // Cinematic loading progress bar -> gate view
  useEffect(() => {
    if (phase !== 'loading') return;
    let p = 0;
    const timer = window.setInterval(() => {
      p += Math.floor(Math.random() * 18) + 14;
      if (p >= 100) {
        setLoadProgress(100);
        window.clearInterval(timer);
        window.setTimeout(() => setPhase('gate'), 260);
      } else {
        setLoadProgress(p);
      }
    }, 85);
    return () => window.clearInterval(timer);
  }, [phase]);

  // Handle deep links from Admin Dashboard (?heatmap=1&focusBuilding=parking)
  useEffect(() => {
    const focusId = searchParams.get('focusBuilding');
    const wantHeatmap = searchParams.get('heatmap') === '1';
    const wantReport = searchParams.get('report') === '1';
    const wantExplore = searchParams.get('explore') === '1';

    if (wantExplore || wantHeatmap || wantReport || focusId) {
      setPhase('explore');
    }
    if (wantHeatmap) {
      setActiveDepartment(null);
      setViewMode('heatmap');
    }
    if (wantReport) setIsReportingMode(true);

    if (focusId) {
      const b = CAMPUS_BUILDINGS.find((item) => item.id === focusId);
      if (b) {
        setCameraCommand({
          position: [b.position[0], 45, b.position[2] + 42],
          lookAt: b.position,
          timestamp: Date.now(),
        });
      }
    }
  }, [searchParams]);

  // Proximity detection for "Press E to Explore"
  const nearbyBuilding = useMemo(() => {
    if (
      phase !== 'explore' ||
      viewMode !== 'normal' ||
      activeDepartment ||
      isReportingMode ||
      selectedBuilding
    ) {
      return null;
    }

    let closest: CampusBuilding | null = null;
    let minDist = 30;
    for (const b of CAMPUS_BUILDINGS) {
      if (b.id === 'main-gate') continue;
      const dist = Math.hypot(pose.x - b.position[0], pose.z - b.position[2]);
      const threshold = Math.max(b.size[0], b.size[2]) * 0.5 + 14;
      if (dist < threshold && dist < minDist) {
        minDist = dist;
        closest = b;
      }
    }
    return closest;
  }, [phase, viewMode, activeDepartment, isReportingMode, selectedBuilding, pose]);

  const flyToBuilding = (b: CampusBuilding) => {
    setSelectedBuilding(b);
    setSelectedIssue(null);
    setCameraCommand({
      position: b.cameraViewPosition,
      lookAt: b.cameraLookAt,
      timestamp: Date.now(),
    });
  };

  // Escape & E proximity keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement ||
        document.activeElement instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === 'Escape') {
        if (pendingPin) setPendingPin(null);
        else if (isReportingMode) setIsReportingMode(false);
      } else if (e.code === 'KeyE' && nearbyBuilding && !pendingPin && !submittedBanner) {
        flyToBuilding(nearbyBuilding);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isReportingMode, pendingPin, nearbyBuilding, submittedBanner]);

  const issueCountsByBuilding = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const iss of issues) {
      counts[iss.buildingId] = (counts[iss.buildingId] ?? 0) + 1;
    }
    return counts;
  }, [issues]);

  const handleStartExplore = () => {
    setSelectedBuilding(null);
    setSelectedIssue(null);
    setPhase('entering');
  };

  const handleEnterDepartment = (deptId: InteriorDepartmentId) => {
    const dept = MAIN_BUILDING_DEPARTMENTS.find((d) => d.id === deptId);
    if (!dept) return;
    if (document.pointerLockElement) document.exitPointerLock();
    setPointerLocked(false);
    setSelectedBuilding(null);
    setSelectedIssue(null);
    setIsReportingMode(false);
    setViewMode('normal');
    setPhase('explore');
    setActiveDepartment(dept);
  };

  const handleExitDepartment = () => {
    setActiveDepartment(null);
    setIsReportingMode(false);
    setSelectedIssue(null);
    const mainBldg = CAMPUS_BUILDINGS.find((b) => b.id === 'main-building')!;
    setCameraCommand({
      position: mainBldg.cameraViewPosition,
      lookAt: mainBldg.cameraLookAt,
      timestamp: Date.now(),
    });
  };

  const handleToggleReporting = () => {
    if (phase !== 'explore') setPhase('explore');
    if (viewMode === 'heatmap') setViewMode('normal');
    setSelectedBuilding(null);
    setSelectedIssue(null);
    setPointerLocked(false);
    if (document.pointerLockElement) document.exitPointerLock();
    setIsReportingMode((prev) => !prev);
  };

  const handleGroundClick = (point: THREE.Vector3) => {
    if (!isReportingMode) return;
    setPendingPin([point.x, 0, point.z]);
  };

  const handleReportSubmit = async (input: NewIssueInput) => {
    const created = await addIssue(input);
    setPendingPin(null);
    setIsReportingMode(false);
    setSubmittedBanner(created);
  };

  const focusCluster = (cluster: HeatmapCluster) => {
    setSelectedCluster(cluster);
    setCameraCommand({
      position: [cluster.x, 38, cluster.z + 34],
      lookAt: [cluster.x, 0, cluster.z],
      timestamp: Date.now(),
    });
  };

  const nearestBuildingForPin = useMemo(() => {
    if (activeDepartment) {
      return (
        CAMPUS_BUILDINGS.find(
          (b) =>
            b.id ===
            (activeDepartment.id === 'library-section' ? 'library' : 'main-building')
        ) ?? CAMPUS_BUILDINGS[1]
      );
    }
    if (!pendingPin) return CAMPUS_BUILDINGS[1];
    return detectNearestLocation(pendingPin[0], pendingPin[2]);
  }, [pendingPin, activeDepartment]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#060a11]">
      {/* 3D Interactive Scene */}
      <CampusCanvas
        phase={phase}
        viewMode={viewMode}
        climate={climate}
        activeDepartment={activeDepartment}
        issues={issues}
        heatmapClusters={heatmapClusters}
        issueCountsByBuilding={issueCountsByBuilding}
        selectedBuildingId={selectedBuilding?.id ?? null}
        selectedIssueId={selectedIssue?.id ?? null}
        selectedClusterId={selectedCluster?.id ?? null}
        isReportingMode={isReportingMode}
        hoverPoint={hoverPoint}
        pendingPin={pendingPin}
        cameraCommand={cameraCommand}
        pointerLockEnabled={pointerLocked}
        isModalOpen={Boolean(pendingPin || submittedBanner)}
        virtualMoveRef={virtualMoveRef}
        onEnterComplete={() => setPhase('explore')}
        onSelectBuilding={(b) => {
          setSelectedIssue(null);
          setSelectedBuilding(b);
        }}
        onEnterDepartment={handleEnterDepartment}
        onSelectIssue={(iss) => {
          setSelectedBuilding(null);
          setSelectedIssue(iss);
        }}
        onSelectCluster={focusCluster}
        onGroundHover={setHoverPoint}
        onGroundClick={handleGroundClick}
        onPointerLockChange={setPointerLocked}
        onPoseUpdate={setPose}
      />

      {/* Loading Screen */}
      {phase === 'loading' && <CinematicLoader progress={loadProgress} />}

      {/* Floating Navigation */}
      {phase !== 'loading' && (
        <Navbar
          viewMode={viewMode}
          showViewSwitch={phase === 'explore' && !activeDepartment}
          onToggleViewMode={(mode) => {
            setActiveDepartment(null);
            setViewMode(mode);
            setIsReportingMode(false);
            setSelectedCluster(null);
            setSearchParams({});
          }}
          onExploreCampus={() => {
            setActiveDepartment(null);
            if (phase === 'gate') handleStartExplore();
            else setViewMode('normal');
          }}
          onStartReport={handleToggleReporting}
        />
      )}

      {/* Gate Landing Overlay */}
      {phase === 'gate' && (
        <GateHeroOverlay onExplore={handleStartExplore} totalIssues={issues.length} />
      )}

      {/* Inside Building / Department View HUD */}
      {phase === 'explore' && activeDepartment && (
        <>
          <InteriorRoomHUD
            department={activeDepartment}
            isReportingMode={isReportingMode}
            onSelectDepartment={handleEnterDepartment}
            onToggleReporting={handleToggleReporting}
            onExitRoom={handleExitDepartment}
          />
          {selectedIssue && !isReportingMode && (
            <IssueDetailPanel
              issue={selectedIssue}
              onClose={() => setSelectedIssue(null)}
            />
          )}
        </>
      )}

      {/* Outdoor Campus Exploration HUD */}
      {phase === 'explore' && !activeDepartment && (
        <>
          {/* Minimap (Top-Left) */}
          <div className="fixed top-20 left-4 z-30">
            <Minimap
              pose={pose}
              issues={issues}
              selectedBuildingId={selectedBuilding?.id ?? null}
              onSelectBuilding={flyToBuilding}
            />
          </div>

          {/* Provisional Architecture Disclosure Pill */}
          <div className="fixed top-20 left-1/2 -translate-x-1/2 z-20 hidden lg:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950/60 border border-white/10 text-[10px] text-slate-400 backdrop-blur-md pointer-events-none">
            Provisional 3D Campus Model • D. Y. Patil College of Engineering, Pune (Varale)
          </div>

          {/* Climate Switcher */}
          <ClimateSwitcher climate={climate} onChangeClimate={setClimate} />

          {/* Proximity "Press E to Explore" Prompt */}
          {nearbyBuilding && (
            <ProximityExplorePrompt
              building={nearbyBuilding}
              onExplore={() => flyToBuilding(nearbyBuilding)}
            />
          )}

          {/* Mobile Touch Virtual Movement Pad */}
          <MobileVirtualControls virtualMoveRef={virtualMoveRef} />

          {/* Controls Legend & Floating Report CTA */}
          <ExplorationControlsHUD
            viewMode={viewMode}
            pointerLocked={pointerLocked}
            isReportingMode={isReportingMode}
            onTogglePointerLock={() => setPointerLocked((prev) => !prev)}
            onToggleReporting={handleToggleReporting}
          />

          {/* Selected Building Info Card */}
          {selectedBuilding && viewMode === 'normal' && !isReportingMode && (
            <BuildingInfoPanel
              building={selectedBuilding}
              issueCount={issueCountsByBuilding[selectedBuilding.id] ?? 0}
              onExploreBuilding={() => flyToBuilding(selectedBuilding)}
              onEnterDepartment={handleEnterDepartment}
              onReportHere={() => {
                setPendingPin([
                  selectedBuilding.position[0],
                  0,
                  selectedBuilding.position[2] +
                    (selectedBuilding.isWalkableZone ? 0 : selectedBuilding.size[2] / 2 + 2.5),
                ]);
                setSelectedBuilding(null);
              }}
              onClose={() => setSelectedBuilding(null)}
            />
          )}

          {/* Selected Issue Marker Detail Popover */}
          {selectedIssue && viewMode === 'normal' && !isReportingMode && (
            <IssueDetailPanel
              issue={selectedIssue}
              onClose={() => setSelectedIssue(null)}
            />
          )}

          {/* Heatmap Most Reported Leaderboard & Cluster Breakdown */}
          {viewMode === 'heatmap' && (
            <HeatmapOverlayPanel
              clusters={heatmapClusters}
              selectedCluster={selectedCluster}
              onFocusCluster={focusCluster}
              onCloseCluster={() => setSelectedCluster(null)}
            />
          )}
        </>
      )}

      {/* Report Issue Form Modal */}
      {pendingPin && (
        <ReportModal
          coordinates={pendingPin}
          defaultLocationName={
            activeDepartment
              ? `${nearestBuildingForPin.name} (${activeDepartment.shortName})`
              : nearestBuildingForPin.name
          }
          defaultBuildingId={nearestBuildingForPin.id}
          onClose={() => setPendingPin(null)}
          onSubmit={handleReportSubmit}
        />
      )}

      {/* Report Submitted Success Modal */}
      {submittedBanner && (
        <SuccessToastModal
          issueTitle={submittedBanner.title}
          locationName={submittedBanner.locationName}
          onViewReport={() => {
            const created = submittedBanner;
            setSubmittedBanner(null);
            setActiveDepartment(null);
            setViewMode('normal');
            setSelectedIssue(created);
            setCameraCommand({
              position: [created.coordX, 8, created.coordZ + 16],
              lookAt: [created.coordX, 1.5, created.coordZ],
              timestamp: Date.now(),
            });
          }}
          onClose={() => setSubmittedBanner(null)}
        />
      )}
    </div>
  );
};
