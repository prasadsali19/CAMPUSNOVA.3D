import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { CampusIssue, DepartmentRoom, SEVERITY_COLORS } from '../../types/campus';
import { getCampusPBRTextures } from '../../lib/pbrTextures';

interface InteriorRoomSceneProps {
  department: DepartmentRoom;
  issues: CampusIssue[];
  isReportingMode: boolean;
  isModalOpen: boolean;
  onSelectIssue: (issue: CampusIssue) => void;
  onFloorClick: (point: THREE.Vector3) => void;
  hoverPoint: THREE.Vector3 | null;
  onFloorHover: (point: THREE.Vector3) => void;
}

function createSmartBoardTexture(dept: DepartmentRoom): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  // Sleek dark smart-board screen
  const bg = ctx.createLinearGradient(0, 0, 1280, 640);
  bg.addColorStop(0, '#09111f');
  bg.addColorStop(1, '#101e36');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 640);

  ctx.strokeStyle = dept.accentColor;
  ctx.lineWidth = 6;
  ctx.strokeRect(16, 16, 1248, 608);

  // Header
  ctx.fillStyle = dept.accentColor;
  ctx.font = 'bold 34px "Space Grotesk", Inter, sans-serif';
  ctx.fillText(dept.boardHeadline, 56, 86);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 22px Inter, system-ui, sans-serif';
  ctx.fillText(dept.boardSubtitle, 56, 128);

  // Department-specific visual diagram
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 164, 1168, 412);

  if (dept.id === 'library-section') {
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 28px Inter, system-ui, sans-serif';
    ctx.fillText('DIGITAL REPOSITORY & READING WING MAP', 90, 224);
    const aisles = [
      'Aisle A1 — Computer Engg & Algorithms',
      'Aisle A2 — AI, Machine Learning & Neural Nets',
      'Aisle B1 — Data Science & Big Data Systems',
      'Aisle B2 — Mechanical, Civil & E&TC Archives',
      'Digital Zone — IEEE Xplore / NPTEL Terminals',
    ];
    ctx.font = '500 24px Inter, system-ui, sans-serif';
    aisles.forEach((line, idx) => {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(96, 266 + idx * 58, 12, 12);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(line, 126, 280 + idx * 58);
    });
  } else if (dept.id === 'aiml-dept') {
    // Neural Network Layers Illustration
    ctx.fillStyle = '#e9d5ff';
    ctx.font = 'bold 26px Inter, system-ui, sans-serif';
    ctx.fillText('NEURAL ARCHITECTURE & VISION LAB — LIVE PIPELINE', 90, 218);
    const layers = [
      { x: 200, nodes: 3, label: 'Input Tensor' },
      { x: 470, nodes: 5, label: 'Hidden Conv' },
      { x: 750, nodes: 4, label: 'Attention' },
      { x: 1020, nodes: 2, label: 'Classifier' },
    ];
    const getNodeY = (count: number, idx: number) => 390 + (idx - (count - 1) / 2) * 58;
    for (let l = 0; l < layers.length - 1; l++) {
      for (let i = 0; i < layers[l].nodes; i++) {
        for (let j = 0; j < layers[l + 1].nodes; j++) {
          ctx.strokeStyle = 'rgba(168, 85, 247, 0.35)';
          ctx.beginPath();
          ctx.moveTo(layers[l].x, getNodeY(layers[l].nodes, i));
          ctx.lineTo(layers[l + 1].x, getNodeY(layers[l + 1].nodes, j));
          ctx.stroke();
        }
      }
    }
    layers.forEach((layer) => {
      for (let i = 0; i < layer.nodes; i++) {
        ctx.beginPath();
        ctx.arc(layer.x, getNodeY(layer.nodes, i), 16, 0, Math.PI * 2);
        ctx.fillStyle = '#a855f7';
        ctx.fill();
        ctx.strokeStyle = '#f3e8ff';
        ctx.stroke();
      }
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '500 20px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(layer.label, layer.x, 548);
    });
    ctx.textAlign = 'left';
  } else if (dept.id === 'aids-dept') {
    ctx.fillStyle = '#a7f3d0';
    ctx.font = 'bold 26px Inter, system-ui, sans-serif';
    ctx.fillText('DATA ANALYTICS & PREDICTIVE MODELING STUDIO', 90, 218);
    // Bar chart + trend line
    const bars = [140, 210, 175, 260, 295, 240, 320];
    bars.forEach((h, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? '#10b981' : '#34d399';
      ctx.fillRect(140 + idx * 135, 515 - h, 72, h);
    });
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.beginPath();
    bars.forEach((h, idx) => {
      const x = 176 + idx * 135;
      const y = 495 - h;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  } else {
    ctx.fillStyle = '#fed7aa';
    ctx.font = 'bold 26px Inter, system-ui, sans-serif';
    ctx.fillText('SYSTEMS ARCHITECTURE & ALGORITHMS LECTURE', 90, 218);
    const blocks = ['Client UI', 'API Gateway', 'Distributed DB', 'Consensus Engine'];
    blocks.forEach((b, idx) => {
      const x = 100 + idx * 275;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x, 320, 220, 110);
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 3;
      ctx.strokeRect(x, 320, 220, 110);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 21px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(b, x + 110, 382);
    });
    ctx.textAlign = 'left';
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

const BookshelfUnit: React.FC<{ position: [number, number, number]; rotationY?: number }> = ({
  position,
  rotationY = 0,
}) => {
  const bookColors = ['#ef4444', '#3b82f6', '#eab308', '#10b981', '#8b5cf6', '#f97316'];
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Wooden Cabinet Frame */}
      <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 3.1, 0.72]} />
        <meshStandardMaterial color="#6b3e26" roughness={0.78} />
      </mesh>
      {/* 4 Shelves of Colorful Books */}
      {[0.55, 1.25, 1.95, 2.65].map((y, rowIdx) => (
        <group key={rowIdx} position={[0, y, 0]}>
          {[-1.2, -0.6, 0, 0.6, 1.2].map((bx, bIdx) => (
            <mesh key={bIdx} position={[bx, 0, 0]} castShadow>
              <boxGeometry args={[0.48, 0.44, 0.78]} />
              <meshStandardMaterial
                color={bookColors[(rowIdx + bIdx) % bookColors.length]}
                roughness={0.65}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

const DeskAndChairSet: React.FC<{ position: [number, number, number]; accentColor: string }> = ({
  position,
  accentColor,
}) => (
  <group position={position}>
    {/* Desk Top */}
    <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
      <boxGeometry args={[2.2, 0.08, 0.9]} />
      <meshStandardMaterial color="#d6c5ad" roughness={0.55} />
    </mesh>
    {/* Desk Legs */}
    <mesh position={[-0.95, 0.39, 0]} castShadow>
      <boxGeometry args={[0.08, 0.78, 0.76]} />
      <meshStandardMaterial color="#1e293b" metalness={0.5} />
    </mesh>
    <mesh position={[0.95, 0.39, 0]} castShadow>
      <boxGeometry args={[0.08, 0.78, 0.76]} />
      <meshStandardMaterial color="#1e293b" metalness={0.5} />
    </mesh>
    {/* Dual Monitors on Desk */}
    {[-0.55, 0.55].map((mx, i) => (
      <group key={i} position={[mx, 1.06, -0.18]}>
        <mesh castShadow>
          <boxGeometry args={[0.72, 0.44, 0.05]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[0.64, 0.36]} />
          <meshStandardMaterial
            color="#0c1b2e"
            emissive={accentColor}
            emissiveIntensity={0.35}
          />
        </mesh>
      </group>
    ))}
    {/* Student Chairs */}
    {[-0.55, 0.55].map((cx, i) => (
      <group key={`chair-${i}`} position={[cx, 0, 0.65]}>
        <mesh position={[0, 0.45, 0]} castShadow>
          <boxGeometry args={[0.52, 0.08, 0.5]} />
          <meshStandardMaterial color="#334155" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.75, 0.22]} castShadow>
          <boxGeometry args={[0.52, 0.52, 0.08]} />
          <meshStandardMaterial color="#334155" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.44, 8]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      </group>
    ))}
  </group>
);

export const InteriorRoomScene: React.FC<InteriorRoomSceneProps> = ({
  department,
  issues,
  isReportingMode,
  isModalOpen,
  onSelectIssue,
  onFloorClick,
  hoverPoint,
  onFloorHover,
}) => {
  const { camera, gl } = useThree();
  const keysRef = useRef<Record<string, boolean>>({});
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const eulerRef = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));

  const smartBoardTex = useMemo(() => createSmartBoardTexture(department), [department]);
  const pbr = useMemo(() => getCampusPBRTextures(), []);

  useEffect(() => {
    return () => smartBoardTex.dispose();
  }, [smartBoardTex]);

  // Reset camera inside room entrance whenever switching departments
  useEffect(() => {
    camera.position.set(0, 2.3, 9.4);
    camera.lookAt(0, 2.3, -8);
    eulerRef.current.setFromQuaternion(camera.quaternion, 'YXZ');
  }, [department.id, camera]);

  // Keyboard + Mouse Drag controls inside the room
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement ||
        document.activeElement instanceof HTMLSelectElement
      ) {
        return;
      }
      keysRef.current[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };
    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (isModalOpen) return;
      isDraggingRef.current = true;
      dragStartRef.current = { x: e.clientX, y: e.clientY };
      eulerRef.current.setFromQuaternion(camera.quaternion, 'YXZ');
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current || isModalOpen) return;
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      dragStartRef.current = { x: e.clientX, y: e.clientY };

      eulerRef.current.y -= dx * 0.0032;
      eulerRef.current.x = THREE.MathUtils.clamp(
        eulerRef.current.x - dy * 0.0032,
        -Math.PI * 0.38,
        Math.PI * 0.38
      );
      camera.quaternion.setFromEuler(eulerRef.current);
    };
    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [gl, camera, isModalOpen]);

  useFrame((_, delta) => {
    if (isModalOpen) return;
    const keys = keysRef.current;
    const forward =
      (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) -
      (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
    const strafe =
      (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) -
      (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);

    if (forward !== 0 || strafe !== 0) {
      const step = 7.5 * Math.min(delta, 0.05);
      const dir = new THREE.Vector3();
      camera.getWorldDirection(dir);
      dir.y = 0;
      if (dir.lengthSq() > 0.0001) dir.normalize();
      const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();

      const nextX = THREE.MathUtils.clamp(
        camera.position.x + (dir.x * forward + right.x * strafe) * step,
        -10.2,
        10.2
      );
      const nextZ = THREE.MathUtils.clamp(
        camera.position.z + (dir.z * forward + right.z * strafe) * step,
        -9.8,
        10.4
      );
      camera.position.set(nextX, 2.3, nextZ);
    }
  });

  // Department-relevant issues mapped safely inside room perimeter
  const deptIssues = useMemo(
    () =>
      issues.filter(
        (i) =>
          i.locationName.toLowerCase().includes(department.shortName.toLowerCase()) ||
          i.description.toLowerCase().includes(department.shortName.toLowerCase()) ||
          (department.id === 'library-section' && i.buildingId === 'library')
      ),
    [issues, department]
  );

  return (
    <group>
      {/* Indoor Lighting */}
      <color attach="background" args={['#0d1522']} />
      <ambientLight intensity={0.7} />
      <hemisphereLight args={['#f8fafc', '#334155', 0.7]} />
      <pointLight position={[-5, 5.4, -3]} intensity={18} distance={22} color="#fff7ed" />
      <pointLight position={[5, 5.4, -3]} intensity={18} distance={22} color="#fff7ed" />
      <pointLight position={[0, 5.4, 5]} intensity={16} distance={22} color="#e0f2fe" />

      {/* Floor (clickable for reporting inside room) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        onPointerMove={(e) => {
          if (isReportingMode) {
            e.stopPropagation();
            onFloorHover(e.point);
          }
        }}
        onClick={(e) => {
          if (isReportingMode) {
            e.stopPropagation();
            onFloorClick(e.point);
          }
        }}
      >
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial
          map={department.kind === 'library' ? pbr.woodFloorMap : pbr.terrazzoMap}
          roughness={department.kind === 'library' ? 0.52 : 0.35}
          metalness={0.08}
        />
      </mesh>

      {/* Ceiling with LED Troffer Strips */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 6.2, 0]}>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.9} />
      </mesh>
      {[-5.5, 0, 5.5].map((lx) => (
        <mesh key={lx} position={[lx, 6.12, 0]}>
          <boxGeometry args={[1.1, 0.08, 16]} />
          <meshStandardMaterial color="#ffffff" emissive="#e0f2fe" emissiveIntensity={1.6} />
        </mesh>
      ))}

      {/* Front Wall (with Terracotta Accent & Smart Board / Library Header) */}
      <mesh position={[0, 3.1, -12]} receiveShadow>
        <boxGeometry args={[24, 6.2, 0.4]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.8} />
      </mesh>
      <mesh position={[0, 3.1, -11.78]}>
        <boxGeometry args={[10.5, 5.2, 0.12]} />
        <meshStandardMaterial color="#b84635" roughness={0.75} />
      </mesh>
      {/* Interactive Smart Display / Department Wall Board */}
      <mesh position={[0, 3.15, -11.66]}>
        <planeGeometry args={[8.6, 4.3]} />
        <meshStandardMaterial
          map={smartBoardTex}
          emissive="#ffffff"
          emissiveMap={smartBoardTex}
          emissiveIntensity={0.35}
          roughness={0.25}
        />
      </mesh>

      {/* Back Wall (with Double Glass Entrance Doors) */}
      <mesh position={[0, 3.1, 12]} receiveShadow>
        <boxGeometry args={[24, 6.2, 0.4]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.5, 11.75]}>
        <boxGeometry args={[3.6, 3.0, 0.14]} />
        <meshStandardMaterial color="#1e3a5f" metalness={0.5} roughness={0.2} />
      </mesh>

      {/* Left Wall with Daylight Campus Windows */}
      <mesh position={[-12, 3.1, 0]} receiveShadow>
        <boxGeometry args={[0.4, 6.2, 24]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
      </mesh>
      {[-6, 0, 6].map((wz) => (
        <mesh key={wz} position={[-11.74, 3.1, wz]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[4.4, 2.8]} />
          <meshStandardMaterial
            color="#bae6fd"
            emissive="#38bdf8"
            emissiveIntensity={0.4}
            roughness={0.15}
          />
        </mesh>
      ))}

      {/* Right Wall (Terracotta Accent + AC Units) */}
      <mesh position={[12, 3.1, 0]} receiveShadow>
        <boxGeometry args={[0.4, 6.2, 24]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.8} />
      </mesh>
      {[-5, 4].map((az) => (
        <mesh key={az} position={[11.6, 4.9, az]} castShadow>
          <boxGeometry args={[0.45, 0.55, 2.4]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
      ))}

      {/* =====================================================================
          FURNITURE LAYOUT: LIBRARY VS CLASSROOM / LAB
         ===================================================================== */}
      {department.kind === 'library' ? (
        <group>
          {/* Bookshelf Aisles on Left & Right */}
          {[-7.5, -2.5, 2.5].map((z) => (
            <React.Fragment key={z}>
              <BookshelfUnit position={[-7.6, 0, z]} />
              <BookshelfUnit position={[7.6, 0, z]} />
            </React.Fragment>
          ))}

          {/* Central Reading Tables */}
          {[-5.5, 0.5, 5.5].map((rz) => (
            <group key={rz} position={[0, 0, rz]}>
              <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
                <boxGeometry args={[4.6, 0.1, 1.8]} />
                <meshStandardMaterial color="#92400e" roughness={0.55} />
              </mesh>
              <mesh position={[-1.8, 0.39, 0]}>
                <boxGeometry args={[0.12, 0.78, 1.4]} />
                <meshStandardMaterial color="#1e293b" />
              </mesh>
              <mesh position={[1.8, 0.39, 0]}>
                <boxGeometry args={[0.12, 0.78, 1.4]} />
                <meshStandardMaterial color="#1e293b" />
              </mesh>
              {/* Glowing Reading Lamp */}
              <mesh position={[0, 1.2, 0]}>
                <cylinderGeometry args={[0.25, 0.35, 0.25, 12]} />
                <meshStandardMaterial
                  color="#38bdf8"
                  emissive="#38bdf8"
                  emissiveIntensity={1.2}
                />
              </mesh>
            </group>
          ))}
        </group>
      ) : (
        <group>
          {/* Instructor Podium */}
          <group position={[-4.5, 0, -8.8]}>
            <mesh position={[0, 0.58, 0]} castShadow>
              <boxGeometry args={[1.6, 1.16, 0.9]} />
              <meshStandardMaterial color="#334155" roughness={0.6} />
            </mesh>
            <mesh position={[0, 1.25, 0]}>
              <boxGeometry args={[0.6, 0.05, 0.4]} />
              <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.4} />
            </mesh>
          </group>

          {/* 3x3 Student Workstation Desk Rows */}
          {[-4.5, -0.5, 3.5].map((rz) =>
            [-6.0, 0, 6.0].map((rx) => (
              <DeskAndChairSet
                key={`${rx}-${rz}`}
                position={[rx, 0, rz]}
                accentColor={department.accentColor}
              />
            ))
          )}

          {/* Department Server / GPU Rack Along Right Wall */}
          <group position={[11.1, 0, -7]}>
            <mesh position={[0, 1.5, 0]} castShadow>
              <boxGeometry args={[1.1, 3.0, 1.6]} />
              <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.3} />
            </mesh>
            <mesh position={[-0.56, 1.8, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[1.2, 2.0]} />
              <meshStandardMaterial
                color="#020617"
                emissive={department.accentColor}
                emissiveIntensity={0.85}
              />
            </mesh>
          </group>
        </group>
      )}

      {/* Indoor Issue Pins (for issues logged in this department) */}
      {deptIssues.map((iss, idx) => {
        const px = THREE.MathUtils.clamp(iss.coordX, -8, 8);
        const pz = THREE.MathUtils.clamp(iss.coordZ, -8, 8);
        const displayX = Math.abs(iss.coordX) > 12 ? -6 + (idx % 4) * 4 : px;
        const displayZ = Math.abs(iss.coordZ) > 12 ? -4 + Math.floor(idx / 4) * 4 : pz;
        const color = SEVERITY_COLORS[iss.severity];

        return (
          <group
            key={iss.id}
            position={[displayX, 0.1, displayZ]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectIssue(iss);
            }}
          >
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.6, 20]} />
              <meshBasicMaterial color={color} transparent opacity={0.65} />
            </mesh>
            <mesh position={[0, 1.0, 0]}>
              <octahedronGeometry args={[0.38, 0]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.4} />
            </mesh>
          </group>
        );
      })}

      {/* Floor Reporting Reticle Inside Room */}
      {isReportingMode && hoverPoint && (
        <group position={[hoverPoint.x, 0.05, hoverPoint.z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.5, 0.75, 24]} />
            <meshBasicMaterial color="#22d3ee" />
          </mesh>
        </group>
      )}
    </group>
  );
};
