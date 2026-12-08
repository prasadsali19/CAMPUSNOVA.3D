import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { CampusBuilding } from '../../types/campus';
import { CAMPUS_BUILDINGS } from '../../data/campusLayout';
import { getCampusPBRTextures } from '../../lib/pbrTextures';

interface GateAndWallsProps {
  gateOpen: boolean;
  onSelectBuilding: (building: CampusBuilding) => void;
  selectedBuildingId: string | null;
}

function createGateSignageTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 2048, 384);
  grad.addColorStop(0, '#111a2b');
  grad.addColorStop(0.5, '#19263c');
  grad.addColorStop(1, '#111a2b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 2048, 384);

  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(40, 22, 1968, 5);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(40, 356, 1968, 5);

  ctx.save();
  ctx.translate(150, 192);
  ctx.beginPath();
  ctx.arc(0, 0, 82, 0, Math.PI * 2);
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#f59e0b';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 66, 0, Math.PI * 2);
  ctx.fillStyle = '#7f1d1d';
  ctx.fill();

  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 40px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DYP', 0, -8);
  ctx.font = 'bold 18px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('VARALE', 0, 28);
  ctx.restore();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 54px "Space Grotesk", Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(56, 189, 248, 0.35)';
  ctx.shadowBlur = 14;
  ctx.fillText('DR. D. Y. PATIL COLLEGE OF ENGINEERING, PUNE', 1120, 152);

  ctx.shadowBlur = 0;
  ctx.fillStyle = '#38bdf8';
  ctx.font = '600 28px Inter, system-ui, sans-serif';
  ctx.fillText('VARALE CAMPUS  •  SMART ENGINEERING ECOSYSTEM', 1120, 244);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Instanced wrought-iron fence pickets atop the front compound walls (1 draw call).
 */
const PerimeterRailings: React.FC = () => {
  const railRef = useRef<THREE.InstancedMesh>(null);
  const positions = useMemo(() => {
    const arr: number[] = [];
    for (let x = -84; x <= -20; x += 2.2) arr.push(x);
    for (let x = 20; x <= 84; x += 2.2) arr.push(x);
    return arr;
  }, []);

  useLayoutEffect(() => {
    if (!railRef.current) return;
    const dummy = new THREE.Object3D();
    positions.forEach((x, idx) => {
      dummy.position.set(x, 3.85, 78);
      dummy.updateMatrix();
      railRef.current!.setMatrixAt(idx, dummy.matrix);
    });
    railRef.current.instanceMatrix.needsUpdate = true;
  }, [positions]);

  return (
    <group>
      <instancedMesh ref={railRef} args={[undefined, undefined, positions.length]} castShadow>
        <cylinderGeometry args={[0.045, 0.045, 1.1, 6]} />
        <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.35} />
      </instancedMesh>
      {/* Top Horizontal Guard Rails */}
      <mesh position={[-52, 4.35, 78]}>
        <boxGeometry args={[66, 0.08, 0.1]} />
        <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.35} />
      </mesh>
      <mesh position={[52, 4.35, 78]}>
        <boxGeometry args={[66, 0.08, 0.1]} />
        <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.35} />
      </mesh>
    </group>
  );
};

export const GateAndWalls: React.FC<GateAndWallsProps> = ({
  gateOpen,
  onSelectBuilding,
  selectedBuildingId,
}) => {
  const signageTex = useMemo(() => createGateSignageTexture(), []);
  const pbr = useMemo(() => getCampusPBRTextures(), []);
  const leftBarrierRef = useRef<THREE.Group>(null);
  const rightBarrierRef = useRef<THREE.Group>(null);
  const gateBuilding = useMemo(
    () => CAMPUS_BUILDINGS.find((b) => b.id === 'main-gate')!,
    []
  );

  useEffect(() => {
    return () => signageTex.dispose();
  }, [signageTex]);

  useFrame((_, delta) => {
    const targetAngle = gateOpen ? Math.PI * 0.44 : 0;
    const speed = Math.min(1, delta * 3.5);
    if (leftBarrierRef.current) {
      leftBarrierRef.current.rotation.z = THREE.MathUtils.lerp(
        leftBarrierRef.current.rotation.z,
        targetAngle,
        speed
      );
    }
    if (rightBarrierRef.current) {
      rightBarrierRef.current.rotation.z = THREE.MathUtils.lerp(
        rightBarrierRef.current.rotation.z,
        -targetAngle,
        speed
      );
    }
  });

  const isSelected = selectedBuildingId === 'main-gate';

  return (
    <group>
      {/* Main College Entrance Gate at Z = 78 */}
      <group
        position={[0, 0, 78]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectBuilding(gateBuilding);
        }}
      >
        {/* Left Monumental Dressed-Stone Pillar */}
        <mesh position={[-11.2, 5.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 10.4, 3.6]} />
          <meshStandardMaterial
            map={pbr.stoneMap}
            bumpMap={pbr.stoneBump}
            bumpScale={0.08}
            color={isSelected ? '#e2e8f0' : '#dcd2c0'}
            roughness={0.78}
            metalness={0.05}
          />
        </mesh>
        {/* Left Pillar Stone Base Plinth & Capital */}
        <mesh position={[-11.2, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.0, 0.9, 4.2]} />
          <meshStandardMaterial color="#334155" roughness={0.65} metalness={0.2} />
        </mesh>
        <mesh position={[-11.2, 10.7, 0]} castShadow>
          <boxGeometry args={[5.1, 0.7, 4.3]} />
          <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.45} />
        </mesh>
        <mesh position={[-9.0, 5.0, 1.85]}>
          <boxGeometry args={[0.16, 7.6, 0.1]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={2.0}
          />
        </mesh>

        {/* Right Monumental Dressed-Stone Pillar */}
        <mesh position={[11.2, 5.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 10.4, 3.6]} />
          <meshStandardMaterial
            map={pbr.stoneMap}
            bumpMap={pbr.stoneBump}
            bumpScale={0.08}
            color={isSelected ? '#e2e8f0' : '#dcd2c0'}
            roughness={0.78}
            metalness={0.05}
          />
        </mesh>
        <mesh position={[11.2, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.0, 0.9, 4.2]} />
          <meshStandardMaterial color="#334155" roughness={0.65} metalness={0.2} />
        </mesh>
        <mesh position={[11.2, 10.7, 0]} castShadow>
          <boxGeometry args={[5.1, 0.7, 4.3]} />
          <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.45} />
        </mesh>
        <mesh position={[9.0, 5.0, 1.85]}>
          <boxGeometry args={[0.16, 7.6, 0.1]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={2.0}
          />
        </mesh>

        {/* Pedestrian Side Archways */}
        <mesh position={[-16.4, 3.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.2, 6.8, 2.2]} />
          <meshStandardMaterial
            map={pbr.stoneMap}
            bumpMap={pbr.stoneBump}
            bumpScale={0.06}
            color="#d2c7b6"
            roughness={0.82}
          />
        </mesh>
        <mesh position={[16.4, 3.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.2, 6.8, 2.2]} />
          <meshStandardMaterial
            map={pbr.stoneMap}
            bumpMap={pbr.stoneBump}
            bumpScale={0.06}
            color="#d2c7b6"
            roughness={0.82}
          />
        </mesh>

        {/* Overhead Spanning Archway Beam */}
        <mesh position={[0, 9.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[28.4, 3.3, 3.4]} />
          <meshStandardMaterial
            map={pbr.stoneMap}
            bumpMap={pbr.stoneBump}
            bumpScale={0.06}
            color="#dfd5c5"
            roughness={0.7}
            metalness={0.08}
          />
        </mesh>
        <mesh position={[0, 11.45, 0]} castShadow>
          <boxGeometry args={[29.4, 0.55, 4.0]} />
          <meshStandardMaterial color="#1e293b" roughness={0.42} metalness={0.5} />
        </mesh>

        {/* Front & Back Signage Fascia Boards */}
        <mesh position={[0, 9.6, 1.88]}>
          <planeGeometry args={[17.8, 2.55]} />
          <meshStandardMaterial
            map={signageTex}
            emissive="#ffffff"
            emissiveMap={signageTex}
            emissiveIntensity={0.42}
            roughness={0.32}
            metalness={0.15}
          />
        </mesh>
        <mesh position={[0, 9.6, -1.88]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[17.8, 2.55]} />
          <meshStandardMaterial
            map={signageTex}
            emissive="#ffffff"
            emissiveMap={signageTex}
            emissiveIntensity={0.3}
            roughness={0.38}
          />
        </mesh>

        <pointLight position={[-5, 7.6, 2.4]} color="#fbbf24" intensity={16} distance={18} />
        <pointLight position={[5, 7.6, 2.4]} color="#fbbf24" intensity={16} distance={18} />

        {/* Central Security Island Divider */}
        <mesh position={[0, 0.25, 0]} receiveShadow castShadow>
          <boxGeometry args={[1.4, 0.5, 5.2]} />
          <meshStandardMaterial color="#475569" roughness={0.8} />
        </mesh>

        {/* Guard Cabin */}
        <group position={[-12.2, 0, -4.2]}>
          <mesh position={[0, 1.6, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.2, 3.2, 3.2]} />
            <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.2} />
          </mesh>
          <mesh position={[0, 3.35, 0]} castShadow>
            <boxGeometry args={[3.8, 0.35, 3.8]} />
            <meshStandardMaterial color="#0f172a" metalness={0.45} />
          </mesh>
          <mesh position={[1.62, 1.85, 0]}>
            <planeGeometry args={[2.0, 1.2]} />
            <meshStandardMaterial
              color="#bae6fd"
              emissive="#38bdf8"
              emissiveIntensity={0.85}
              metalness={0.6}
              roughness={0.1}
            />
          </mesh>
        </group>

        {/* Animated Boom Barrier Gates */}
        <group position={[-8.6, 1.15, 0.6]} ref={leftBarrierRef}>
          <mesh position={[0, -0.5, 0]} castShadow>
            <boxGeometry args={[0.5, 1.2, 0.5]} />
            <meshStandardMaterial color="#f97316" roughness={0.4} metalness={0.25} />
          </mesh>
          <mesh position={[3.8, 0.1, 0]} castShadow>
            <boxGeometry args={[7.6, 0.16, 0.16]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.2} />
          </mesh>
        </group>

        <group position={[8.6, 1.15, 0.6]} ref={rightBarrierRef}>
          <mesh position={[0, -0.5, 0]} castShadow>
            <boxGeometry args={[0.5, 1.2, 0.5]} />
            <meshStandardMaterial color="#f97316" roughness={0.4} metalness={0.25} />
          </mesh>
          <mesh position={[-3.8, 0.1, 0]} castShadow>
            <boxGeometry args={[7.6, 0.16, 0.16]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.2} />
          </mesh>
        </group>
      </group>

      {/* Perimeter Dressed-Stone Compound Walls */}
      <mesh position={[-53, 1.65, 78]} castShadow receiveShadow>
        <boxGeometry args={[68, 3.3, 0.8]} />
        <meshStandardMaterial
          map={pbr.stoneMap}
          bumpMap={pbr.stoneBump}
          bumpScale={0.05}
          color="#c7bba7"
          roughness={0.86}
        />
      </mesh>
      <mesh position={[53, 1.65, 78]} castShadow receiveShadow>
        <boxGeometry args={[68, 3.3, 0.8]} />
        <meshStandardMaterial
          map={pbr.stoneMap}
          bumpMap={pbr.stoneBump}
          bumpScale={0.05}
          color="#c7bba7"
          roughness={0.86}
        />
      </mesh>
      <mesh position={[-87, 1.65, -7]} castShadow receiveShadow>
        <boxGeometry args={[0.8, 3.3, 170]} />
        <meshStandardMaterial
          map={pbr.stoneMap}
          bumpMap={pbr.stoneBump}
          bumpScale={0.05}
          color="#c7bba7"
          roughness={0.86}
        />
      </mesh>
      <mesh position={[87, 1.65, -7]} castShadow receiveShadow>
        <boxGeometry args={[0.8, 3.3, 170]} />
        <meshStandardMaterial
          map={pbr.stoneMap}
          bumpMap={pbr.stoneBump}
          bumpScale={0.05}
          color="#c7bba7"
          roughness={0.86}
        />
      </mesh>
      <mesh position={[0, 1.65, -92]} castShadow receiveShadow>
        <boxGeometry args={[175, 3.3, 0.8]} />
        <meshStandardMaterial
          map={pbr.stoneMap}
          bumpMap={pbr.stoneBump}
          bumpScale={0.05}
          color="#c7bba7"
          roughness={0.86}
        />
      </mesh>

      {/* Wrought-iron railings along front wall */}
      <PerimeterRailings />

      {/* Compound Wall Piers along South Frontage */}
      {[-75, -60, -45, -30, 30, 45, 60, 75].map((x) => (
        <mesh key={`pier-${x}`} position={[x, 2.0, 78]} castShadow>
          <boxGeometry args={[1.4, 4.0, 1.2]} />
          <meshStandardMaterial color="#475569" roughness={0.65} />
        </mesh>
      ))}
    </group>
  );
};
