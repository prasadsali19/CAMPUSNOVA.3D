import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { CampusBuilding, DepartmentRoom, InteriorDepartmentId } from '../../types/campus';
import { CAMPUS_BUILDINGS, MAIN_BUILDING_DEPARTMENTS } from '../../data/campusLayout';
import { getCampusPBRTextures } from '../../lib/pbrTextures';

interface CampusBuildingsProps {
  selectedBuildingId: string | null;
  issueCountsByBuilding: Record<string, number>;
  onSelectBuilding: (building: CampusBuilding) => void;
  onEnterDepartment?: (deptId: InteriorDepartmentId) => void;
  showLabels: boolean;
  isReportingMode: boolean;
  onReportGroundClick?: (point: THREE.Vector3) => void;
}

/**
 * Procedural Royal-Blue Main Building Signboard Texture
 * Matching: "DR. D. Y. PATIL COLLEGE OF ENGINEERING & INNOVATION"
 */
function createBlueCollegeSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1536;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Royal blue background
  const grad = ctx.createLinearGradient(0, 0, 1536, 256);
  grad.addColorStop(0, '#172554');
  grad.addColorStop(0.5, '#1e3a8a');
  grad.addColorStop(1, '#172554');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1536, 256);

  // Crisp white double border
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 1512, 232);

  // Left Shield Crest
  ctx.save();
  ctx.translate(105, 128);
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#fbbf24';
  ctx.stroke();
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 34px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DYP', 0, 0);
  ctx.restore();

  // Top Trust Subtitle
  ctx.fillStyle = '#bfdbfe';
  ctx.font = '600 26px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DR. D. Y. PATIL EDUCATIONAL FEDERATION', 815, 68);

  // Main Bold White College Title
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px "Space Grotesk", Inter, system-ui, sans-serif';
  ctx.fillText('DR. D. Y. PATIL COLLEGE OF ENGINEERING & INNOVATION', 815, 134);

  // Location Line
  ctx.fillStyle = '#93c5fd';
  ctx.font = '600 24px Inter, system-ui, sans-serif';
  ctx.fillText('VARALE, TALEGAON, PUNE', 815, 194);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural NAAC 'A' Medallion Badge Texture
 */
function createNaacBadgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 512);

  // Outer Gold Sunburst Ring
  ctx.save();
  ctx.translate(256, 240);
  ctx.beginPath();
  ctx.arc(0, 0, 175, 0, Math.PI * 2);
  ctx.fillStyle = '#eab308';
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#ca8a04';
  ctx.stroke();

  // Inner Dark Maroon Circle
  ctx.beginPath();
  ctx.arc(0, 0, 122, 0, Math.PI * 2);
  ctx.fillStyle = '#7f1d1d';
  ctx.fill();

  // Bold White "A"
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 148px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('A', 0, 8);

  // Top "ACCREDITED" Text
  ctx.fillStyle = '#451a03';
  ctx.font = 'bold 24px Inter, system-ui, sans-serif';
  ctx.fillText('ACCREDITED', 0, -144);
  ctx.restore();

  // Bottom NAAC Ribbon
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(106, 368, 300, 68);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 4;
  ctx.strokeRect(106, 368, 300, 68);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('NAAC', 256, 404);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * White-framed recessed dark glass window bay matching the real DYPCOE building
 */
const FramedWindowBay: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  width: number;
  height: number;
  mullions?: number;
}> = ({ position, rotation = [0, 0, 0], width, height, mullions = 2 }) => {
  const dividerXs = useMemo(() => {
    const arr: number[] = [];
    for (let i = 1; i < mullions; i++) {
      arr.push(-width / 2 + (width / mullions) * i);
    }
    return arr;
  }, [width, mullions]);

  return (
    <group position={position} rotation={rotation}>
      {/* Crisp White Recessed Reveal Box */}
      <mesh>
        <boxGeometry args={[width + 0.36, height + 0.32, 0.24]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.6} />
      </mesh>
      {/* Dark Tinted Reflective Window Glass */}
      <mesh position={[0, 0, 0.08]}>
        <boxGeometry args={[width - 0.14, height - 0.14, 0.16]} />
        <meshStandardMaterial
          color="#0f2338"
          emissive="#1d4ed8"
          emissiveIntensity={0.14}
          roughness={0.08}
          metalness={0.88}
          envMapIntensity={1.7}
        />
      </mesh>
      {/* Architectural Sunshade Ledge (Chhajja) */}
      <mesh position={[0, height / 2 + 0.24, 0.28]} castShadow>
        <boxGeometry args={[width + 0.52, 0.14, 0.52]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.65} />
      </mesh>
      {/* White Vertical Window Mullions */}
      {dividerXs.map((dx, i) => (
        <mesh key={i} position={[dx, 0, 0.15]}>
          <boxGeometry args={[0.28, height, 0.08]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.5} />
        </mesh>
      ))}
      {/* Subtle Horizontal Transom Bar */}
      <mesh position={[0, 0, 0.14]}>
        <boxGeometry args={[width, 0.1, 0.08]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
      </mesh>
    </group>
  );
};

/**
 * Potted ornamental plant for the front courtyard & steps
 */
const TerracottaPotPlant: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.28, 0]} castShadow>
      <cylinderGeometry args={[0.32, 0.22, 0.56, 12]} />
      <meshStandardMaterial color="#c2593f" roughness={0.85} />
    </mesh>
    <mesh position={[0, 0.72, 0]} castShadow>
      <dodecahedronGeometry args={[0.45, 0]} />
      <meshStandardMaterial color="#2a723c" roughness={0.85} />
    </mesh>
  </group>
);

const WindowGrid: React.FC<{
  width: number;
  height: number;
  rows: number;
  cols: number;
  position: [number, number, number];
  rotation?: [number, number, number];
}> = ({ width, height, rows, cols, position, rotation = [0, 0, 0] }) => {
  const panes = useMemo(() => {
    const arr: [number, number][] = [];
    const cellW = width / cols;
    const cellH = height / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = -width / 2 + cellW * (c + 0.5);
        const y = -height / 2 + cellH * (r + 0.5);
        arr.push([x, y]);
      }
    }
    return { arr, w: cellW * 0.78, h: cellH * 0.64 };
  }, [width, height, rows, cols]);

  return (
    <group position={position} rotation={rotation}>
      {panes.arr.map(([x, y], idx) => (
        <group key={idx} position={[x, y, 0]}>
          {/* White Frame */}
          <mesh>
            <planeGeometry args={[panes.w + 0.24, panes.h + 0.2]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.6} />
          </mesh>
          {/* Dark Reflective Glass */}
          <mesh position={[0, 0, 0.03]}>
            <planeGeometry args={[panes.w - 0.06, panes.h - 0.06]} />
            <meshStandardMaterial
              color="#0f2338"
              emissive="#1e3a5f"
              emissiveIntensity={0.16}
              roughness={0.08}
              metalness={0.88}
              envMapIntensity={1.65}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const CampusBuildings: React.FC<CampusBuildingsProps> = ({
  selectedBuildingId,
  issueCountsByBuilding,
  onSelectBuilding,
  onEnterDepartment,
  showLabels,
  isReportingMode,
  onReportGroundClick,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const pbr = useMemo(() => getCampusPBRTextures(), []);

  const blueSignTex = useMemo(() => createBlueCollegeSignTexture(), []);
  const naacBadgeTex = useMemo(() => createNaacBadgeTexture(), []);

  useEffect(() => {
    return () => {
      blueSignTex.dispose();
      naacBadgeTex.dispose();
    };
  }, [blueSignTex, naacBadgeTex]);

  const handleClick = (
    b: CampusBuilding,
    e: { stopPropagation: () => void; point: THREE.Vector3 }
  ) => {
    e.stopPropagation();
    if (isReportingMode && b.isWalkableZone && onReportGroundClick) {
      onReportGroundClick(e.point);
      return;
    }
    onSelectBuilding(b);
  };

  const getBuilding = (id: string) => CAMPUS_BUILDINGS.find((b) => b.id === id)!;

  const mainBldg = getBuilding('main-building');
  const blockA = getBuilding('block-a');
  const blockB = getBuilding('block-b');
  const library = getBuilding('library');
  const canteen = getBuilding('canteen');
  const parking = getBuilding('parking');
  const garden = getBuilding('garden');
  const sports = getBuilding('sports');

  const terracottaWall = selectedBuildingId === mainBldg.id ? '#cf5b47' : '#b84635';
  const terracottaDark = '#9e3829';

  const renderBadge = (b: CampusBuilding, yOffset: number) => {
    const isActive = selectedBuildingId === b.id || hoveredId === b.id;
    if (!showLabels && !isActive) return null;
    const count = issueCountsByBuilding[b.id] ?? 0;

    return (
      <Html
        position={[0, yOffset, 0]}
        center
        distanceFactor={48}
        zIndexRange={[10, 0]}
        style={{ pointerEvents: 'none' }}
      >
        <div
          className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap backdrop-blur-md transition-all border ${
            isActive
              ? 'bg-cyan-500/25 border-cyan-300/70 text-white scale-105 shadow-lg'
              : 'bg-slate-950/75 border-white/15 text-slate-200'
          }`}
        >
          <span>{b.shortName}</span>
          {count > 0 && (
            <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-orange-500/25 text-orange-300 text-[10px] font-semibold">
              {count}
            </span>
          )}
        </div>
      </Html>
    );
  };

  return (
    <group>
      {/* =====================================================================
          1. MAIN ACADEMIC BUILDING — U-Shaped Terracotta Red Architecture
             Matching DYPCOE & Innovation (Varale) Reference Photos
         ===================================================================== */}
      <group
        position={mainBldg.position}
        onClick={(e) => handleClick(mainBldg, e)}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredId(mainBldg.id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredId(null);
          document.body.style.cursor = 'auto';
        }}
      >
        {/* --- CENTRAL RECESSED BLOCK (x: -14..14, z: -15..2 relative) --- */}
        <group position={[0, 0, -6]}>
          {/* Wide Gray Concrete Courtyard Entrance Steps (4 tiers) */}
          <mesh position={[0, 0.18, 12.6]} receiveShadow castShadow>
            <boxGeometry args={[27, 0.36, 4.4]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.42, 11.7]} receiveShadow castShadow>
            <boxGeometry args={[25, 0.36, 3.4]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.68, 10.8]} receiveShadow castShadow>
            <boxGeometry args={[23, 0.36, 2.4]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.85} />
          </mesh>

          {/* Main Central 3-Story Terracotta Structure */}
          <mesh position={[0, 6.6, 0]} castShadow receiveShadow>
            <boxGeometry args={[26, 13.2, 16]} />
            <meshStandardMaterial
              map={pbr.terracottaMap}
              bumpMap={pbr.terracottaBump}
              bumpScale={0.06}
              color={selectedBuildingId === mainBldg.id ? '#f19484' : '#ffffff'}
              roughness={0.78}
            />
          </mesh>

          {/* Recessed Ground Floor Entrance Lobby Opening */}
          <mesh position={[0, 1.85, 7.6]}>
            <boxGeometry args={[17, 2.6, 1.2]} />
            <meshStandardMaterial color="#1e1b18" roughness={0.8} />
          </mesh>
          {/* Entrance Pillars & Doors */}
          {[-5.5, -1.8, 1.8, 5.5].map((px) => (
            <mesh key={px} position={[px, 1.85, 8.05]} castShadow>
              <boxGeometry args={[0.55, 2.7, 0.55]} />
              <meshStandardMaterial color={terracottaWall} roughness={0.72} />
            </mesh>
          ))}

          {/* Left & Right Corner Pilaster Piers */}
          <mesh position={[-12.6, 7.2, 7.8]} castShadow>
            <boxGeometry args={[1.2, 14.4, 1.0]} />
            <meshStandardMaterial color={terracottaDark} roughness={0.78} />
          </mesh>
          <mesh position={[12.6, 7.2, 7.8]} castShadow>
            <boxGeometry args={[1.2, 14.4, 1.0]} />
            <meshStandardMaterial color={terracottaDark} roughness={0.78} />
          </mesh>

          {/* Central Building Window Bays (2nd & 3rd floors, twin wide pairs) */}
          <FramedWindowBay position={[-4.5, 5.4, 8.05]} width={5.8} height={2.5} mullions={2} />
          <FramedWindowBay position={[4.5, 5.4, 8.05]} width={5.8} height={2.5} mullions={2} />
          <FramedWindowBay position={[-4.5, 9.2, 8.05]} width={5.8} height={2.5} mullions={2} />
          <FramedWindowBay position={[4.5, 9.2, 8.05]} width={5.8} height={2.5} mullions={2} />

          {/* Vertical Stairwell Side Narrow Windows */}
          <FramedWindowBay position={[-10.2, 5.4, 8.05]} width={1.8} height={2.5} mullions={1} />
          <FramedWindowBay position={[-10.2, 9.2, 8.05]} width={1.8} height={2.5} mullions={1} />
          <FramedWindowBay position={[10.2, 5.4, 8.05]} width={1.8} height={2.5} mullions={1} />
          <FramedWindowBay position={[10.2, 9.2, 8.05]} width={1.8} height={2.5} mullions={1} />

          {/* Royal Blue College Signboard at Top of Central Block */}
          <mesh position={[0, 12.15, 8.18]} castShadow>
            <boxGeometry args={[18.8, 2.35, 0.32]} />
            <meshStandardMaterial color="#172554" roughness={0.35} />
          </mesh>
          <mesh position={[0, 12.15, 8.36]}>
            <planeGeometry args={[18.4, 2.15]} />
            <meshStandardMaterial
              map={blueSignTex}
              emissive="#ffffff"
              emissiveMap={blueSignTex}
              emissiveIntensity={0.18}
              roughness={0.35}
            />
          </mesh>

          {/* Gold NAAC 'A' Medallion Badge Mounted Above Signboard */}
          <mesh position={[0, 15.2, 8.2]}>
            <planeGeometry args={[3.6, 3.6]} />
            <meshStandardMaterial
              map={naacBadgeTex}
              transparent
              alphaTest={0.2}
              side={THREE.DoubleSide}
              roughness={0.35}
            />
          </mesh>

          {/* Back Facade Windows */}
          <WindowGrid
            width={22}
            height={8}
            rows={2}
            cols={6}
            position={[0, 7.2, -8.08]}
            rotation={[0, Math.PI, 0]}
          />
        </group>

        {/* --- LEFT PROJECTING WING (West Wing, angled gently outward like photo) --- */}
        <group position={[-22.5, 0, 2]} rotation={[0, 0.14, 0]}>
          {/* Main Wing Block */}
          <mesh position={[0, 6.8, 0]} castShadow receiveShadow>
            <boxGeometry args={[18, 13.6, 26]} />
            <meshStandardMaterial
              map={pbr.terracottaMap}
              bumpMap={pbr.terracottaBump}
              bumpScale={0.06}
              color={selectedBuildingId === mainBldg.id ? '#f19484' : '#ffffff'}
              roughness={0.78}
            />
          </mesh>
          {/* Sloped Rooftop Parapet Crown (taller at front-outer edge, slopes inward) */}
          <mesh position={[0, 14.0, 0]} rotation={[0.045, 0, 0]} castShadow>
            <boxGeometry args={[18.4, 1.4, 26.2]} />
            <meshStandardMaterial color={terracottaDark} roughness={0.78} />
          </mesh>
          {/* Raised Rooftop Pier Columns */}
          {[-12.6, 0, 12.6].map((pz) => (
            <mesh key={`lpier-${pz}`} position={[8.6, 14.8, pz]} castShadow>
              <boxGeometry args={[1.3, 1.9, 1.3]} />
              <meshStandardMaterial color={terracottaDark} roughness={0.75} />
            </mesh>
          ))}

          {/* Front Face Windows (facing South Courtyard/Lawn) */}
          <FramedWindowBay position={[-3.8, 5.2, 13.06]} width={5.4} height={2.6} mullions={2} />
          <FramedWindowBay position={[4.2, 5.2, 13.06]} width={5.4} height={2.6} mullions={2} />
          <FramedWindowBay position={[-3.8, 9.6, 13.06]} width={5.4} height={2.6} mullions={2} />
          <FramedWindowBay position={[4.2, 9.6, 13.06]} width={5.4} height={2.6} mullions={2} />

          {/* Courtyard-Facing Inner East Facade Windows */}
          <FramedWindowBay
            position={[9.06, 5.2, 6.5]}
            rotation={[0, Math.PI / 2, 0]}
            width={6.8}
            height={2.6}
            mullions={2}
          />
          <FramedWindowBay
            position={[9.06, 5.2, -3.5]}
            rotation={[0, Math.PI / 2, 0]}
            width={6.8}
            height={2.6}
            mullions={2}
          />
          <FramedWindowBay
            position={[9.06, 9.6, 6.5]}
            rotation={[0, Math.PI / 2, 0]}
            width={6.8}
            height={2.6}
            mullions={2}
          />
          <FramedWindowBay
            position={[9.06, 9.6, -3.5]}
            rotation={[0, Math.PI / 2, 0]}
            width={6.8}
            height={2.6}
            mullions={2}
          />

          {/* Outer West Facade Windows */}
          <WindowGrid
            width={20}
            height={8.2}
            rows={2}
            cols={4}
            position={[-9.06, 7.4, 0]}
            rotation={[0, -Math.PI / 2, 0]}
          />

          {/* Trimmed Green Hedge Along Base */}
          <mesh position={[0, 0.75, 13.9]} castShadow receiveShadow>
            <boxGeometry args={[18.2, 1.5, 1.3]} />
            <meshStandardMaterial color="#1f592c" roughness={0.92} />
          </mesh>
        </group>

        {/* --- RIGHT PROJECTING WING (East Wing, symmetrical match) --- */}
        <group position={[22.5, 0, 2]} rotation={[0, -0.14, 0]}>
          {/* Main Wing Block */}
          <mesh position={[0, 6.8, 0]} castShadow receiveShadow>
            <boxGeometry args={[18, 13.6, 26]} />
            <meshStandardMaterial
              map={pbr.terracottaMap}
              bumpMap={pbr.terracottaBump}
              bumpScale={0.06}
              color={selectedBuildingId === mainBldg.id ? '#f19484' : '#ffffff'}
              roughness={0.78}
            />
          </mesh>
          {/* Sloped Rooftop Parapet Crown */}
          <mesh position={[0, 14.0, 0]} rotation={[0.045, 0, 0]} castShadow>
            <boxGeometry args={[18.4, 1.4, 26.2]} />
            <meshStandardMaterial color={terracottaDark} roughness={0.78} />
          </mesh>
          {/* Raised Rooftop Pier Columns */}
          {[-12.6, 0, 12.6].map((pz) => (
            <mesh key={`rpier-${pz}`} position={[-8.6, 14.8, pz]} castShadow>
              <boxGeometry args={[1.3, 1.9, 1.3]} />
              <meshStandardMaterial color={terracottaDark} roughness={0.75} />
            </mesh>
          ))}

          {/* Front Face Windows (facing South Lawn) */}
          <FramedWindowBay position={[-4.2, 5.2, 13.06]} width={5.4} height={2.6} mullions={2} />
          <FramedWindowBay position={[3.8, 5.2, 13.06]} width={5.4} height={2.6} mullions={2} />
          <FramedWindowBay position={[-4.2, 9.6, 13.06]} width={5.4} height={2.6} mullions={2} />
          <FramedWindowBay position={[3.8, 9.6, 13.06]} width={5.4} height={2.6} mullions={2} />

          {/* Courtyard-Facing Inner West Facade Windows */}
          <FramedWindowBay
            position={[-9.06, 5.2, 6.5]}
            rotation={[0, -Math.PI / 2, 0]}
            width={6.8}
            height={2.6}
            mullions={2}
          />
          <FramedWindowBay
            position={[-9.06, 5.2, -3.5]}
            rotation={[0, -Math.PI / 2, 0]}
            width={6.8}
            height={2.6}
            mullions={2}
          />
          <FramedWindowBay
            position={[-9.06, 9.6, 6.5]}
            rotation={[0, -Math.PI / 2, 0]}
            width={6.8}
            height={2.6}
            mullions={2}
          />
          <FramedWindowBay
            position={[-9.06, 9.6, -3.5]}
            rotation={[0, -Math.PI / 2, 0]}
            width={6.8}
            height={2.6}
            mullions={2}
          />

          {/* Outer East Facade Windows */}
          <WindowGrid
            width={20}
            height={8.2}
            rows={2}
            cols={4}
            position={[9.06, 7.4, 0]}
            rotation={[0, Math.PI / 2, 0]}
          />

          {/* Trimmed Green Hedge Along Base */}
          <mesh position={[0, 0.75, 13.9]} castShadow receiveShadow>
            <boxGeometry args={[18.2, 1.5, 1.3]} />
            <meshStandardMaterial color="#1f592c" roughness={0.92} />
          </mesh>
        </group>

        {/* --- COURTYARD PAVER WALKWAY, LAWN & POTTED PLANTS --- */}
        {/* Interlocking Gray Paver Plaza in Courtyard */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.075, 11]} receiveShadow>
          <planeGeometry args={[28, 20]} />
          <meshStandardMaterial
            map={pbr.paverMap}
            bumpMap={pbr.paverBump}
            bumpScale={0.05}
            roughness={0.85}
          />
        </mesh>
        {/* Left & Right Manicured Courtyard Lawns (non-overlapping with pavers/road) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-24, 0.055, 14]} receiveShadow>
          <planeGeometry args={[20, 12]} />
          <meshStandardMaterial map={pbr.grassMap} color="#3a7a42" roughness={0.92} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[24, 0.055, 14]} receiveShadow>
          <planeGeometry args={[20, 12]} />
          <meshStandardMaterial map={pbr.grassMap} color="#3a7a42" roughness={0.92} />
        </mesh>

        {/* Terracotta Potted Plants along courtyard & steps */}
        {[-12, -6, 6, 12].map((px) => (
          <TerracottaPotPlant key={`pot-${px}`} position={[px, 0, 8.8]} />
        ))}
        <TerracottaPotPlant position={[-8.5, 0, 15.5]} />
        <TerracottaPotPlant position={[-8.5, 0, 18.5]} />

        {/* Clickable 3D Department Wing Markers on Main Building */}
        {showLabels &&
          onEnterDepartment &&
          (
            [
              { dept: MAIN_BUILDING_DEPARTMENTS[0], pos: [-6.5, 3.6, 3.6] as [number, number, number] },
              { dept: MAIN_BUILDING_DEPARTMENTS[1], pos: [-22.5, 16.5, 8] as [number, number, number] },
              { dept: MAIN_BUILDING_DEPARTMENTS[2], pos: [22.5, 16.5, 8] as [number, number, number] },
              { dept: MAIN_BUILDING_DEPARTMENTS[3], pos: [6.5, 3.6, 3.6] as [number, number, number] },
            ] as { dept: DepartmentRoom; pos: [number, number, number] }[]
          ).map(({ dept, pos }) => (
            <Html key={dept.id} position={pos} center distanceFactor={52} zIndexRange={[18, 0]}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEnterDepartment(dept.id);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-950/88 hover:bg-cyan-500 hover:text-slate-950 text-[11px] font-semibold text-white border border-white/25 hover:border-cyan-300 backdrop-blur-md shadow-lg whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5"
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: dept.accentColor }}
                />
                {dept.shortName}
              </button>
            </Html>
          ))}

        {renderBadge(mainBldg, 19.5)}
      </group>

      {/* =====================================================================
          2. ACADEMIC BLOCK A (CS & IT) — Matching Terracotta & White Trim
         ===================================================================== */}
      <group
        position={blockA.position}
        onClick={(e) => handleClick(blockA, e)}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredId(blockA.id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredId(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 0.4, 0]} receiveShadow>
          <boxGeometry args={[26, 0.8, 32]} />
          <meshStandardMaterial color="#475569" roughness={0.85} />
        </mesh>
        <mesh position={[0, 7.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[22, 13.8, 28]} />
          <meshStandardMaterial
            map={pbr.terracottaMap}
            bumpMap={pbr.terracottaBump}
            bumpScale={0.06}
            color={selectedBuildingId === blockA.id ? '#f19484' : '#ffffff'}
            roughness={0.78}
          />
        </mesh>
        {/* Parapet Crown & Rooftop Solar Photovoltaic Array */}
        <mesh position={[0, 14.9, 0]} castShadow>
          <boxGeometry args={[22.6, 0.9, 28.6]} />
          <meshStandardMaterial color={terracottaDark} roughness={0.78} />
        </mesh>
        <mesh position={[-2, 15.85, -3]} rotation={[0.2, 0, 0]} castShadow>
          <boxGeometry args={[12, 0.16, 7.5]} />
          <meshStandardMaterial color="#0f294a" metalness={0.82} roughness={0.18} />
        </mesh>
        <mesh position={[5, 16.0, 6]} castShadow>
          <boxGeometry args={[3.4, 1.4, 2.8]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.5} metalness={0.35} />
        </mesh>
        {/* Entrance Canopy, Steps & Glass Double Doors (South-East side) */}
        <mesh position={[12.5, 4.4, 0]} castShadow>
          <boxGeometry args={[3.4, 0.45, 7.2]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[11.08, 2.1, 0]}>
          <boxGeometry args={[0.16, 3.6, 4.6]} />
          <meshStandardMaterial color="#0c263f" metalness={0.85} roughness={0.1} />
        </mesh>
        {/* Upper-floor Balconies with Glass Railings */}
        {[6.6, 10.6].map((by) => (
          <group key={by} position={[0, by, 14.6]}>
            <mesh castShadow>
              <boxGeometry args={[11, 0.25, 1.6]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.65, 0.72]}>
              <boxGeometry args={[11, 1.0, 0.08]} />
              <meshStandardMaterial color="#38bdf8" transparent opacity={0.35} metalness={0.8} roughness={0.1} />
            </mesh>
          </group>
        ))}
        {/* Structural Pilasters on East Facade */}
        {[-10, 0, 10].map((z) => (
          <mesh key={z} position={[11.15, 7.6, z]} castShadow>
            <boxGeometry args={[0.6, 14.2, 0.9]} />
            <meshStandardMaterial color={terracottaDark} roughness={0.75} />
          </mesh>
        ))}
        {/* Framed Windows facing East (toward central boulevard) */}
        <WindowGrid
          width={24}
          height={10.5}
          rows={3}
          cols={6}
          position={[11.08, 7.8, 0]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <WindowGrid
          width={18}
          height={10.5}
          rows={3}
          cols={4}
          position={[0, 7.8, 14.08]}
        />
        {/* Hedge Row along front */}
        <mesh position={[12.2, 0.7, 0]} castShadow>
          <boxGeometry args={[1.2, 1.4, 24]} />
          <meshStandardMaterial color="#1f592c" roughness={0.92} />
        </mesh>
        {renderBadge(blockA, 18.5)}
      </group>

      {/* =====================================================================
          3. ACADEMIC BLOCK B (Mech & Civil) — Matching Terracotta & White Trim
         ===================================================================== */}
      <group
        position={blockB.position}
        onClick={(e) => handleClick(blockB, e)}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredId(blockB.id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredId(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 0.4, 0]} receiveShadow>
          <boxGeometry args={[26, 0.8, 32]} />
          <meshStandardMaterial color="#475569" roughness={0.85} />
        </mesh>
        <mesh position={[0, 7.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[22, 13.8, 28]} />
          <meshStandardMaterial
            map={pbr.terracottaMap}
            bumpMap={pbr.terracottaBump}
            bumpScale={0.06}
            color={selectedBuildingId === blockB.id ? '#f19484' : '#ffffff'}
            roughness={0.78}
          />
        </mesh>
        <mesh position={[0, 14.9, 0]} castShadow>
          <boxGeometry args={[22.6, 0.9, 28.6]} />
          <meshStandardMaterial color={terracottaDark} roughness={0.78} />
        </mesh>
        <mesh position={[2, 15.85, -3]} rotation={[0.2, 0, 0]} castShadow>
          <boxGeometry args={[12, 0.16, 7.5]} />
          <meshStandardMaterial color="#0f294a" metalness={0.82} roughness={0.18} />
        </mesh>
        <mesh position={[-5, 16.0, 6]} castShadow>
          <boxGeometry args={[3.4, 1.4, 2.8]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.5} metalness={0.35} />
        </mesh>
        {/* West Entrance Canopy & Glass Double Doors */}
        <mesh position={[-12.5, 4.4, 0]} castShadow>
          <boxGeometry args={[3.4, 0.45, 7.2]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[-11.08, 2.1, 0]}>
          <boxGeometry args={[0.16, 3.6, 4.6]} />
          <meshStandardMaterial color="#0c263f" metalness={0.85} roughness={0.1} />
        </mesh>
        {/* Upper-floor Balconies */}
        {[6.6, 10.6].map((by) => (
          <group key={by} position={[0, by, 14.6]}>
            <mesh castShadow>
              <boxGeometry args={[11, 0.25, 1.6]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.65, 0.72]}>
              <boxGeometry args={[11, 1.0, 0.08]} />
              <meshStandardMaterial color="#60a5fa" transparent opacity={0.35} metalness={0.8} roughness={0.1} />
            </mesh>
          </group>
        ))}
        {[-10, 0, 10].map((z) => (
          <mesh key={z} position={[-11.15, 7.6, z]} castShadow>
            <boxGeometry args={[0.6, 14.2, 0.9]} />
            <meshStandardMaterial color={terracottaDark} roughness={0.75} />
          </mesh>
        ))}
        <WindowGrid
          width={24}
          height={10.5}
          rows={3}
          cols={6}
          position={[-11.08, 7.8, 0]}
          rotation={[0, -Math.PI / 2, 0]}
        />
        <WindowGrid
          width={18}
          height={10.5}
          rows={3}
          cols={4}
          position={[0, 7.8, 14.08]}
        />
        <mesh position={[-12.2, 0.7, 0]} castShadow>
          <boxGeometry args={[1.2, 1.4, 24]} />
          <meshStandardMaterial color="#1f592c" roughness={0.92} />
        </mesh>
        {renderBadge(blockB, 18.5)}
      </group>

      {/* =====================================================================
          4. CENTRAL LIBRARY & INNOVATION HUB (x=-46, z=-42)
         ===================================================================== */}
      <group
        position={library.position}
        onClick={(e) => handleClick(library, e)}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredId(library.id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredId(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 0.4, 0]} receiveShadow>
          <cylinderGeometry args={[12.5, 13, 0.8, 32]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>
        <mesh position={[0, 5.6, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[10.5, 10.5, 9.6, 32]} />
          <meshStandardMaterial
            color="#102a43"
            emissive="#8b5cf6"
            emissiveIntensity={0.22}
            roughness={0.18}
            metalness={0.75}
          />
        </mesh>
        <mesh position={[0, 10.9, 0]} castShadow>
          <cylinderGeometry args={[12.8, 12.2, 1.1, 32]} />
          <meshStandardMaterial
            color={selectedBuildingId === library.id ? '#cf5b47' : '#b84635'}
            roughness={0.65}
          />
        </mesh>
        <mesh position={[0, 12.0, 0]}>
          <sphereGeometry args={[5.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#6366f1"
            emissiveIntensity={0.35}
            transparent
            opacity={0.78}
            roughness={0.15}
          />
        </mesh>
        {renderBadge(library, 15.5)}
      </group>

      {/* =====================================================================
          5. CAMPUS CANTEEN & FOOD COURT (x=46, z=-42)
         ===================================================================== */}
      <group
        position={canteen.position}
        onClick={(e) => handleClick(canteen, e)}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredId(canteen.id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredId(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 0.25, 2]} receiveShadow>
          <boxGeometry args={[26, 0.5, 24]} />
          <meshStandardMaterial color="#475569" roughness={0.85} />
        </mesh>
        <mesh position={[0, 3.8, -3.5]} castShadow receiveShadow>
          <boxGeometry args={[21, 6.6, 11]} />
          <meshStandardMaterial color="#b84635" roughness={0.74} />
        </mesh>
        <mesh position={[0, 2.8, 2.08]}>
          <planeGeometry args={[15, 3.2]} />
          <meshStandardMaterial
            color="#fef3c7"
            emissive="#f59e0b"
            emissiveIntensity={0.5}
            roughness={0.25}
          />
        </mesh>
        <mesh position={[0, 7.6, 1.5]} rotation={[0.12, 0, 0]} castShadow>
          <boxGeometry args={[24, 0.55, 19]} />
          <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.4} />
        </mesh>
        {[-6, 0, 6].map((tx) => (
          <group key={tx} position={[tx, 0.5, 7.5]}>
            <mesh position={[0, 0.75, 0]} castShadow>
              <cylinderGeometry args={[1.1, 1.1, 0.12, 16]} />
              <meshStandardMaterial color="#fb923c" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.35, 0]}>
              <cylinderGeometry args={[0.14, 0.25, 0.7, 8]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
          </group>
        ))}
        {renderBadge(canteen, 11.5)}
      </group>

      {/* =====================================================================
          6. PARKING AREA (x=-46, z=48)
         ===================================================================== */}
      <group
        position={parking.position}
        onClick={(e) => handleClick(parking, e)}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredId(parking.id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredId(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]} receiveShadow>
          <planeGeometry args={[32, 28]} />
          <meshStandardMaterial color="#1e2430" roughness={0.88} />
        </mesh>
        {[-12, -8, -4, 0, 4, 8, 12].map((x) => (
          <mesh key={`stall-${x}`} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.065, -5]}>
            <planeGeometry args={[0.16, 6]} />
            <meshStandardMaterial color="#eab308" />
          </mesh>
        ))}
        <group position={[0, 0, 6]}>
          {[-10, 0, 10].map((px) => (
            <mesh key={px} position={[px, 1.8, 0]} castShadow>
              <cylinderGeometry args={[0.15, 0.18, 3.6, 8]} />
              <meshStandardMaterial color="#475569" metalness={0.6} />
            </mesh>
          ))}
          <mesh position={[0, 3.7, 0]} rotation={[0.14, 0, 0]} castShadow>
            <boxGeometry args={[25, 0.2, 6.2]} />
            <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.25} />
          </mesh>
        </group>
        {[
          { x: -10, z: -5, color: '#38bdf8' },
          { x: -2, z: -5, color: '#e2e8f0' },
          { x: 6, z: -5, color: '#f97316' },
        ].map((car, i) => (
          <group key={i} position={[car.x, 0.45, car.z]}>
            <mesh castShadow>
              <boxGeometry args={[2.1, 0.75, 4.2]} />
              <meshStandardMaterial color={car.color} metalness={0.5} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.55, -0.2]} castShadow>
              <boxGeometry args={[1.7, 0.55, 2.2]} />
              <meshStandardMaterial color="#0f172a" roughness={0.2} />
            </mesh>
          </group>
        ))}
        {renderBadge(parking, 6.8)}
      </group>

      {/* =====================================================================
          7. CENTRAL LAWN & BOTANICAL GARDEN (x=0, z=12)
         ===================================================================== */}
      <group
        position={garden.position}
        onClick={(e) => handleClick(garden, e)}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredId(garden.id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredId(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]} receiveShadow>
          <circleGeometry args={[13.5, 40]} />
          <meshStandardMaterial color="#2c7036" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.18, 0]} receiveShadow>
          <cylinderGeometry args={[13.8, 14.0, 0.25, 40, 1, true]} />
          <meshStandardMaterial color="#94a3b8" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[4.2, 4.5, 0.8, 28]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.78, 0]}>
          <circleGeometry args={[3.8, 28]} />
          <meshStandardMaterial
            color="#0284c7"
            emissive="#38bdf8"
            emissiveIntensity={0.65}
            roughness={0.1}
          />
        </mesh>
        <mesh position={[0, 1.5, 0]} castShadow>
          <cylinderGeometry args={[0.6, 1.1, 1.8, 16]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
        </mesh>
        {renderBadge(garden, 5.2)}
      </group>

      {/* =====================================================================
          8. SPORTS COURT & OPEN AMPHITHEATER (x=46, z=48)
         ===================================================================== */}
      <group
        position={sports.position}
        onClick={(e) => handleClick(sports, e)}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredId(sports.id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredId(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]} receiveShadow>
          <planeGeometry args={[28, 18]} />
          <meshStandardMaterial color="#1e3a5f" roughness={0.75} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.065, 0]}>
          <ringGeometry args={[2.6, 2.85, 32]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.065, 0]}>
          <planeGeometry args={[0.2, 17.5]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
        {[-13.5, 13.5].map((hx, idx) => (
          <group key={hx} position={[hx, 0, 0]}>
            <mesh position={[0, 1.8, 0]} castShadow>
              <cylinderGeometry args={[0.14, 0.16, 3.6, 8]} />
              <meshStandardMaterial color="#f97316" />
            </mesh>
            <mesh position={[idx === 0 ? 0.5 : -0.5, 3.3, 0]} castShadow>
              <boxGeometry args={[0.12, 1.2, 1.8]} />
              <meshStandardMaterial color="#f8fafc" transparent opacity={0.85} />
            </mesh>
          </group>
        ))}
        {[0, 1, 2].map((step) => (
          <mesh
            key={step}
            position={[0, 0.4 + step * 0.65, 11.2 + step * 1.4]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[24, 0.65, 1.3]} />
            <meshStandardMaterial color="#475569" roughness={0.8} />
          </mesh>
        ))}
        {renderBadge(sports, 6.5)}
      </group>
    </group>
  );
};
