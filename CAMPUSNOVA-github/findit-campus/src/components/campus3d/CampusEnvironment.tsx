import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ClimateMode } from '../../types/campus';
import { ClimateAndOuterWorld } from './ClimateAndOuterWorld';
import { getCampusPBRTextures } from '../../lib/pbrTextures';

/**
 * Instanced Trees (trunks + 3 foliage spheres collapsed into 4 draw calls total).
 */
const InstancedTrees: React.FC<{ trees: [number, number, number, number][] }> = ({ trees }) => {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const foliageMainRef = useRef<THREE.InstancedMesh>(null);
  const foliageTopRef = useRef<THREE.InstancedMesh>(null);
  const foliageSideRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const greens = ['#1f5934', '#26683c', '#2d7645'];

    trees.forEach(([x, y, z, s], i) => {
      // Trunk
      dummy.position.set(x, y + 1.6 * s, z);
      dummy.scale.set(s, s, s);
      dummy.rotation.set(0, i * 0.7, 0);
      dummy.updateMatrix();
      trunkRef.current?.setMatrixAt(i, dummy.matrix);

      // Main Canopy
      dummy.position.set(x, y + 4.0 * s, z);
      dummy.scale.set(s, s * 0.92, s);
      dummy.updateMatrix();
      foliageMainRef.current?.setMatrixAt(i, dummy.matrix);
      color.set(greens[i % greens.length]);
      foliageMainRef.current?.setColorAt(i, color);

      // Upper Canopy Cluster
      dummy.position.set(x + 0.55 * s, y + 4.8 * s, z + 0.35 * s);
      dummy.scale.set(s * 0.72, s * 0.72, s * 0.72);
      dummy.updateMatrix();
      foliageTopRef.current?.setMatrixAt(i, dummy.matrix);

      // Side Canopy Cluster
      dummy.position.set(x - 0.55 * s, y + 4.4 * s, z - 0.35 * s);
      dummy.scale.set(s * 0.66, s * 0.66, s * 0.66);
      dummy.updateMatrix();
      foliageSideRef.current?.setMatrixAt(i, dummy.matrix);
    });

    [trunkRef, foliageMainRef, foliageTopRef, foliageSideRef].forEach((ref) => {
      if (ref.current) {
        ref.current.instanceMatrix.needsUpdate = true;
        if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
      }
    });
  }, [trees]);

  const count = trees.length;
  return (
    <group>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, count]} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.36, 3.2, 8]} />
        <meshStandardMaterial color="#583c2c" roughness={0.92} />
      </instancedMesh>
      <instancedMesh ref={foliageMainRef} args={[undefined, undefined, count]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1.9, 1]} />
        <meshStandardMaterial roughness={0.85} />
      </instancedMesh>
      <instancedMesh ref={foliageTopRef} args={[undefined, undefined, count]} castShadow>
        <dodecahedronGeometry args={[1.9, 1]} />
        <meshStandardMaterial color="#2f7d4b" roughness={0.82} />
      </instancedMesh>
      <instancedMesh ref={foliageSideRef} args={[undefined, undefined, count]} castShadow>
        <dodecahedronGeometry args={[1.9, 1]} />
        <meshStandardMaterial color="#1f5b35" roughness={0.84} />
      </instancedMesh>
    </group>
  );
};

/**
 * Instanced Campus Streetlights (3 draw calls total for all avenue lamps).
 */
const InstancedStreetLights: React.FC<{
  lights: { pos: [number, number, number]; flip: boolean }[];
  isEvening: boolean;
}> = ({ lights, isEvening }) => {
  const poleRef = useRef<THREE.InstancedMesh>(null);
  const armRef = useRef<THREE.InstancedMesh>(null);
  const bulbRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    lights.forEach(({ pos, flip }, i) => {
      const armOffset = flip ? -0.9 : 0.9;
      dummy.position.set(pos[0], pos[1] + 3.2, pos[2]);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      poleRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(pos[0] + armOffset * 0.5, pos[1] + 6.3, pos[2]);
      dummy.updateMatrix();
      armRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(pos[0] + armOffset, pos[1] + 6.18, pos[2]);
      dummy.updateMatrix();
      bulbRef.current?.setMatrixAt(i, dummy.matrix);
    });
    [poleRef, armRef, bulbRef].forEach((ref) => {
      if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
    });
  }, [lights]);

  const count = lights.length;
  return (
    <group>
      <instancedMesh ref={poleRef} args={[undefined, undefined, count]} castShadow>
        <cylinderGeometry args={[0.09, 0.14, 6.4, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.32} />
      </instancedMesh>
      <instancedMesh ref={armRef} args={[undefined, undefined, count]}>
        <boxGeometry args={[1.1, 0.12, 0.14]} />
        <meshStandardMaterial color="#475569" metalness={0.65} />
      </instancedMesh>
      <instancedMesh ref={bulbRef} args={[undefined, undefined, count]}>
        <boxGeometry args={[0.55, 0.14, 0.32]} />
        <meshStandardMaterial
          color="#fef3c7"
          emissive="#fbbf24"
          emissiveIntensity={isEvening ? 3.2 : 1.6}
        />
      </instancedMesh>
    </group>
  );
};

const Bench: React.FC<{ position: [number, number, number]; rotationY?: number }> = ({
  position,
  rotationY = 0,
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
      <boxGeometry args={[2.1, 0.12, 0.65]} />
      <meshStandardMaterial color="#7c4a21" roughness={0.72} />
    </mesh>
    <mesh position={[0, 0.85, -0.26]} rotation={[-0.15, 0, 0]} castShadow>
      <boxGeometry args={[2.1, 0.52, 0.1]} />
      <meshStandardMaterial color="#8c5426" roughness={0.75} />
    </mesh>
    <mesh position={[-0.85, 0.22, 0]} castShadow>
      <boxGeometry args={[0.12, 0.44, 0.55]} />
      <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} />
    </mesh>
    <mesh position={[0.85, 0.22, 0]} castShadow>
      <boxGeometry args={[0.12, 0.44, 0.55]} />
      <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} />
    </mesh>
  </group>
);

export const CampusEnvironment: React.FC<{
  climate: ClimateMode;
  onGroundHover?: (point: THREE.Vector3) => void;
  onGroundClick?: (point: THREE.Vector3) => void;
  isReportingMode: boolean;
}> = ({ climate, onGroundHover, onGroundClick, isReportingMode }) => {
  const pbr = useMemo(() => getCampusPBRTextures(), []);
  const roadRoughness = climate === 'monsoon' ? 0.22 : 0.82;
  const roadMetalness = climate === 'monsoon' ? 0.32 : 0.05;

  const trees = useMemo<[number, number, number, number][]>(
    () => [
      // Outer entrance boulevard
      [-15, 0, 92, 1.15],
      [15, 0, 92, 1.2],
      [-16, 0, 106, 1.05],
      [16, 0, 106, 1.1],
      [-28, 0, 84, 1.25],
      [28, 0, 84, 1.2],
      [-55, 0, 85, 1.3],
      [55, 0, 85, 1.25],
      // Main internal boulevard avenue
      [-12.5, 0, 62, 1.05],
      [12.5, 0, 62, 1.1],
      [-12.5, 0, 44, 1.15],
      [12.5, 0, 44, 1.05],
      [-12.5, 0, 30, 1.1],
      [12.5, 0, 30, 1.15],
      // Around Central Lawn & walkways
      [-18, 0, 14, 1.2],
      [18, 0, 14, 1.25],
      [-22, 0, -10, 1.15],
      [22, 0, -10, 1.15],
      // Perimeter & building shade trees
      [-74, 0, 62, 1.3],
      [-74, 0, 26, 1.35],
      [-74, 0, -18, 1.25],
      [-74, 0, -60, 1.3],
      [74, 0, 62, 1.3],
      [74, 0, 26, 1.25],
      [74, 0, -18, 1.35],
      [74, 0, -60, 1.3],
      [-28, 0, -72, 1.25],
      [0, 0, -74, 1.35],
      [28, 0, -72, 1.25],
      // Outer perimeter Varale greenery belt
      [-104, 0, 65, 1.5],
      [-108, 0, 20, 1.4],
      [-106, 0, -45, 1.55],
      [104, 0, 65, 1.5],
      [108, 0, 32, 1.45],
      [104, 0, -58, 1.5],
      [-45, 0, -108, 1.5],
      [45, 0, -108, 1.5],
    ],
    []
  );

  const streetLights = useMemo<{ pos: [number, number, number]; flip: boolean }[]>(
    () => [
      { pos: [-9.2, 0, 95], flip: false },
      { pos: [9.2, 0, 95], flip: true },
      { pos: [-9.2, 0, 66], flip: false },
      { pos: [9.2, 0, 66], flip: true },
      { pos: [-9.2, 0, 50], flip: false },
      { pos: [9.2, 0, 50], flip: true },
      { pos: [-9.2, 0, 34], flip: false },
      { pos: [9.2, 0, 34], flip: true },
      { pos: [-28, 0, 24], flip: false },
      { pos: [28, 0, 24], flip: true },
      { pos: [-28, 0, -18], flip: false },
      { pos: [28, 0, -18], flip: true },
      { pos: [-24, 0, 52], flip: true },
      { pos: [24, 0, 52], flip: false },
    ],
    []
  );

  return (
    <group>
      <ClimateAndOuterWorld climate={climate} />

      {/* Interactive Outer Terrain Surface (captures raycast for Report Issue Pin Placement) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.02, 10]}
        receiveShadow
        onPointerMove={(e) => {
          if (isReportingMode && onGroundHover) {
            e.stopPropagation();
            onGroundHover(e.point);
          }
        }}
        onClick={(e) => {
          if (isReportingMode && onGroundClick) {
            e.stopPropagation();
            onGroundClick(e.point);
          }
        }}
      >
        <planeGeometry args={[480, 480]} />
        <meshStandardMaterial map={pbr.grassMap} color="#26472b" roughness={0.95} />
      </mesh>

      {/* Inner Campus Turf Base */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -7]} receiveShadow>
        <planeGeometry args={[172, 168]} />
        <meshStandardMaterial map={pbr.grassMap} color="#3a7242" roughness={0.92} />
      </mesh>

      {/* Main Entrance Boulevard (Textured Asphalt) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 72]} receiveShadow>
        <planeGeometry args={[16, 98]} />
        <meshStandardMaterial
          map={pbr.asphaltMap}
          bumpMap={pbr.asphaltBump}
          bumpScale={0.04}
          roughness={roadRoughness}
          metalness={roadMetalness}
        />
      </mesh>
      {/* Boulevard Paver Sidewalks */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-9.2, 0.05, 72]} receiveShadow>
        <planeGeometry args={[2.4, 98]} />
        <meshStandardMaterial
          map={pbr.paverMap}
          bumpMap={pbr.paverBump}
          bumpScale={0.04}
          roughness={0.85}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[9.2, 0.05, 72]} receiveShadow>
        <planeGeometry args={[2.4, 98]} />
        <meshStandardMaterial
          map={pbr.paverMap}
          bumpMap={pbr.paverBump}
          bumpScale={0.04}
          roughness={0.85}
        />
      </mesh>

      {/* Boulevard Center Dashed Markings */}
      {[32, 40, 48, 56, 64, 72, 84, 92, 100, 108].map((z) => (
        <mesh key={`lane-${z}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.045, z]}>
          <planeGeometry args={[0.28, 3.8]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.55} />
        </mesh>
      ))}

      {/* Zebra Crosswalk inside Gate */}
      {[-5.5, -3.3, -1.1, 1.1, 3.3, 5.5].map((x) => (
        <mesh key={`zebra-${x}`} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.045, 71.5]}>
          <planeGeometry args={[1.1, 3.2]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.55} />
        </mesh>
      ))}

      {/* East-West & Loop Campus Roads (PBR Asphalt) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 24]} receiveShadow>
        <planeGeometry args={[136, 10]} />
        <meshStandardMaterial
          map={pbr.asphaltMap}
          bumpMap={pbr.asphaltBump}
          bumpScale={0.04}
          roughness={roadRoughness}
          metalness={roadMetalness}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -18]} receiveShadow>
        <planeGeometry args={[136, 10]} />
        <meshStandardMaterial
          map={pbr.asphaltMap}
          bumpMap={pbr.asphaltBump}
          bumpScale={0.04}
          roughness={roadRoughness}
          metalness={roadMetalness}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-26, 0.03, 12]} receiveShadow>
        <planeGeometry args={[8.5, 118]} />
        <meshStandardMaterial
          map={pbr.asphaltMap}
          bumpMap={pbr.asphaltBump}
          bumpScale={0.04}
          roughness={roadRoughness}
          metalness={roadMetalness}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[26, 0.03, 12]} receiveShadow>
        <planeGeometry args={[8.5, 118]} />
        <meshStandardMaterial
          map={pbr.asphaltMap}
          bumpMap={pbr.asphaltBump}
          bumpScale={0.04}
          roughness={roadRoughness}
          metalness={roadMetalness}
        />
      </mesh>

      {/* Paved Interlocking Paver Promenade toward Main Academic Building */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, -10]} receiveShadow>
        <planeGeometry args={[12, 34]} />
        <meshStandardMaterial
          map={pbr.paverMap}
          bumpMap={pbr.paverBump}
          bumpScale={0.05}
          roughness={0.82}
        />
      </mesh>

      {/* Instanced Trees & Streetlights */}
      <InstancedTrees trees={trees} />
      <InstancedStreetLights
        lights={streetLights}
        isEvening={climate === 'night' || climate === 'sunset'}
      />

      {/* Campus Benches around Garden & Walkways */}
      <Bench position={[-11, 0, 12]} rotationY={Math.PI / 2} />
      <Bench position={[11, 0, 12]} rotationY={-Math.PI / 2} />
      <Bench position={[-7, 0, -8]} rotationY={Math.PI / 2} />
      <Bench position={[7, 0, -8]} rotationY={-Math.PI / 2} />
      <Bench position={[29, 0, -30]} rotationY={0} />
    </group>
  );
};
