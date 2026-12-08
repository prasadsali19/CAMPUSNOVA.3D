import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import {
  CampusBuilding,
  CampusIssue,
  ClimateMode,
  DepartmentRoom,
  ExperiencePhase,
  HeatmapCluster,
  InteriorDepartmentId,
  ViewMode,
} from '../../types/campus';
import { CampusEnvironment } from './CampusEnvironment';
import { GateAndWalls } from './GateAndWalls';
import { CampusBuildings } from './CampusBuildings';
import { IssueMarkersAndHeatmap } from './IssueMarkersAndHeatmap';
import { CameraRig, CameraTargetCommand } from './CameraRig';
import { InteriorRoomScene } from './InteriorRoomScene';

interface CampusCanvasProps {
  phase: ExperiencePhase;
  viewMode: ViewMode;
  climate: ClimateMode;
  activeDepartment: DepartmentRoom | null;
  issues: CampusIssue[];
  heatmapClusters: HeatmapCluster[];
  issueCountsByBuilding: Record<string, number>;
  selectedBuildingId: string | null;
  selectedIssueId: string | null;
  selectedClusterId: string | null;
  isReportingMode: boolean;
  hoverPoint: THREE.Vector3 | null;
  pendingPin: [number, number, number] | null;
  cameraCommand: CameraTargetCommand | null;
  pointerLockEnabled: boolean;
  isModalOpen: boolean;
  virtualMoveRef: React.MutableRefObject<{ forward: number; strafe: number }>;
  onEnterComplete: () => void;
  onSelectBuilding: (building: CampusBuilding) => void;
  onEnterDepartment: (deptId: InteriorDepartmentId) => void;
  onSelectIssue: (issue: CampusIssue) => void;
  onSelectCluster: (cluster: HeatmapCluster) => void;
  onGroundHover: (point: THREE.Vector3) => void;
  onGroundClick: (point: THREE.Vector3) => void;
  onPointerLockChange: (locked: boolean) => void;
  onPoseUpdate: (pose: { x: number; z: number; yaw: number }) => void;
}

export const CampusCanvas: React.FC<CampusCanvasProps> = ({
  phase,
  viewMode,
  climate,
  activeDepartment,
  issues,
  heatmapClusters,
  issueCountsByBuilding,
  selectedBuildingId,
  selectedIssueId,
  selectedClusterId,
  isReportingMode,
  hoverPoint,
  pendingPin,
  cameraCommand,
  pointerLockEnabled,
  isModalOpen,
  virtualMoveRef,
  onEnterComplete,
  onSelectBuilding,
  onEnterDepartment,
  onSelectIssue,
  onSelectCluster,
  onGroundHover,
  onGroundClick,
  onPointerLockChange,
  onPoseUpdate,
}) => {
  const isSmallScreen = useMemo(
    () => typeof window !== 'undefined' && window.innerWidth < 768,
    []
  );

  return (
    <Canvas
      shadows="percentage"
      dpr={isSmallScreen ? [1, 1.25] : [1, 1.75]}
      camera={{ fov: 55, near: 0.3, far: 650, position: [18, 21, 132] }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
      className="w-full h-full block touch-none"
    >
      {/* Procedural Zero-Network Environment Reflection Probe for Glass & Metals */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color={climate === 'sunset' ? '#fdba74' : '#e0f2fe'}
          position={[0, 15, 10]}
          scale={[30, 12, 1]}
          rotation={[Math.PI / 3, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#93c5fd"
          position={[-20, 8, -10]}
          scale={[20, 10, 1]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#fef3c7"
          position={[20, 10, 5]}
          scale={[20, 10, 1]}
          rotation={[0, -Math.PI / 2, 0]}
        />
      </Environment>

      {activeDepartment ? (
        <InteriorRoomScene
          department={activeDepartment}
          issues={issues}
          isReportingMode={isReportingMode}
          isModalOpen={isModalOpen}
          onSelectIssue={onSelectIssue}
          onFloorClick={onGroundClick}
          hoverPoint={hoverPoint}
          onFloorHover={onGroundHover}
        />
      ) : (
        <>
          <CameraRig
            phase={phase}
            viewMode={viewMode}
            onEnterComplete={onEnterComplete}
            cameraCommand={cameraCommand}
            pointerLockEnabled={pointerLockEnabled}
            onPointerLockChange={onPointerLockChange}
            onPoseUpdate={onPoseUpdate}
            isModalOpen={isModalOpen}
            virtualMoveRef={virtualMoveRef}
          />

          <CampusEnvironment
            climate={climate}
            isReportingMode={isReportingMode}
            onGroundHover={onGroundHover}
            onGroundClick={onGroundClick}
          />

          <GateAndWalls
            gateOpen={phase === 'entering' || phase === 'explore'}
            onSelectBuilding={onSelectBuilding}
            selectedBuildingId={selectedBuildingId}
          />

          <CampusBuildings
            selectedBuildingId={selectedBuildingId}
            issueCountsByBuilding={issueCountsByBuilding}
            onSelectBuilding={onSelectBuilding}
            onEnterDepartment={onEnterDepartment}
            showLabels={phase === 'explore' && viewMode === 'normal'}
            isReportingMode={isReportingMode}
            onReportGroundClick={onGroundClick}
          />

          {phase === 'explore' && (
            <IssueMarkersAndHeatmap
              issues={issues}
              heatmapClusters={heatmapClusters}
              viewMode={viewMode}
              selectedIssueId={selectedIssueId}
              selectedClusterId={selectedClusterId}
              onSelectIssue={onSelectIssue}
              onSelectCluster={onSelectCluster}
              isReportingMode={isReportingMode}
              hoverPoint={hoverPoint}
              pendingPin={pendingPin}
            />
          )}
        </>
      )}
    </Canvas>
  );
};
