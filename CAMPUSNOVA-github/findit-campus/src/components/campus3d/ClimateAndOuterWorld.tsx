import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import { ClimateMode } from '../../types/campus';

interface ClimateConfig {
  topColor: string;
  midColor: string;
  horizonColor: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  sunPos: [number, number, number];
  sunColor: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  cloudColor: string;
  cloudOpacity: number;
}

const CLIMATE_CONFIGS: Record<ClimateMode, ClimateConfig> = {
  sunny: {
    topColor: '#1d4ed8',
    midColor: '#60a5fa',
    horizonColor: '#dbeafe',
    fogColor: '#c3dff7',
    fogNear: 155,
    fogFar: 420,
    sunPos: [85, 105, 75],
    sunColor: '#fff7ed',
    sunIntensity: 2.45,
    hemiSky: '#e0f2fe',
    hemiGround: '#334155',
    hemiIntensity: 0.95,
    cloudColor: '#ffffff',
    cloudOpacity: 0.88,
  },
  sunset: {
    topColor: '#0f172a',
    midColor: '#6d3b6e',
    horizonColor: '#fb923c',
    fogColor: '#a8655e',
    fogNear: 135,
    fogFar: 380,
    sunPos: [-95, 28, -50],
    sunColor: '#fdba74',
    sunIntensity: 2.15,
    hemiSky: '#fda4af',
    hemiGround: '#1e293b',
    hemiIntensity: 0.72,
    cloudColor: '#fed7aa',
    cloudOpacity: 0.78,
  },
  monsoon: {
    topColor: '#1e293b',
    midColor: '#475569',
    horizonColor: '#94a3b8',
    fogColor: '#64748b',
    fogNear: 85,
    fogFar: 280,
    sunPos: [40, 75, 30],
    sunColor: '#cbd5e1',
    sunIntensity: 1.2,
    hemiSky: '#94a3b8',
    hemiGround: '#1e293b',
    hemiIntensity: 0.85,
    cloudColor: '#475569',
    cloudOpacity: 0.92,
  },
  night: {
    topColor: '#020617',
    midColor: '#0f172a',
    horizonColor: '#1e293b',
    fogColor: '#0b1220',
    fogNear: 115,
    fogFar: 350,
    sunPos: [-60, 85, -45],
    sunColor: '#93c5fd',
    sunIntensity: 0.65,
    hemiSky: '#334155',
    hemiGround: '#090d16',
    hemiIntensity: 0.48,
    cloudColor: '#1e293b',
    cloudOpacity: 0.5,
  },
};

const RainSystem: React.FC = () => {
  const rainRef = useRef<THREE.Points>(null);
  const count = 2000;

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 240;
      arr[i * 3 + 1] = Math.random() * 85;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 240;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (!rainRef.current) return;
    const pos = rainRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const fall = Math.min(delta, 0.05) * 68;
    for (let i = 0; i < count; i++) {
      let y = pos.getY(i) - fall;
      if (y < 0) y = 85;
      pos.setY(i, y);
    }
    pos.needsUpdate = true;
  });

  return (
    <points ref={rainRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#bae6fd"
        size={0.45}
        transparent
        opacity={0.62}
        depthWrite={false}
      />
    </points>
  );
};

const DriftingClouds: React.FC<{ color: string; opacity: number }> = ({
  color,
  opacity,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const clouds = useMemo(
    () => [
      { pos: [-70, 58, -60] as [number, number, number], s: 1.4 },
      { pos: [30, 66, -85] as [number, number, number], s: 1.7 },
      { pos: [95, 60, 15] as [number, number, number], s: 1.3 },
      { pos: [-95, 64, 45] as [number, number, number], s: 1.5 },
      { pos: [0, 70, 95] as [number, number, number], s: 1.2 },
    ],
    []
  );

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.position.x = Math.sin(clock.getElapsedTime() * 0.03) * 14;
    }
  });

  return (
    <group ref={groupRef}>
      {clouds.map((c, idx) => (
        <group key={idx} position={c.pos} scale={c.s}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[7, 12, 10]} />
            <meshStandardMaterial
              color={color}
              transparent
              opacity={opacity}
              roughness={1}
            />
          </mesh>
          <mesh position={[6.5, -1, 1]}>
            <sphereGeometry args={[5.5, 12, 10]} />
            <meshStandardMaterial
              color={color}
              transparent
              opacity={opacity}
              roughness={1}
            />
          </mesh>
          <mesh position={[-6, -1.2, -1]}>
            <sphereGeometry args={[5.2, 12, 10]} />
            <meshStandardMaterial
              color={color}
              transparent
              opacity={opacity}
              roughness={1}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const ClimateAndOuterWorld: React.FC<{ climate: ClimateMode }> = ({
  climate,
}) => {
  const cfg = CLIMATE_CONFIGS[climate];

  const skyShader = useMemo(
    () => ({
      uniforms: {
        topColor: { value: new THREE.Color(cfg.topColor) },
        midColor: { value: new THREE.Color(cfg.midColor) },
        horizonColor: { value: new THREE.Color(cfg.horizonColor) },
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 horizonColor;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition).y;
          vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.24, max(h, 0.0)));
          col = mix(col, topColor, smoothstep(0.2, 0.72, max(h, 0.0)));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }),
    [cfg.topColor, cfg.midColor, cfg.horizonColor]
  );

  // Sahyadri rolling hills encircling the Varale campus
  const hills = useMemo(
    () => [
      { pos: [-160, 0, -140] as [number, number, number], r: 58, h: 36, c: '#1f4d2e' },
      { pos: [-75, 0, -165] as [number, number, number], r: 65, h: 42, c: '#245835' },
      { pos: [20, 0, -172] as [number, number, number], r: 72, h: 46, c: '#1b472b' },
      { pos: [120, 0, -155] as [number, number, number], r: 62, h: 38, c: '#235533' },
      { pos: [175, 0, -65] as [number, number, number], r: 58, h: 34, c: '#1f4d2e' },
      { pos: [172, 0, 55] as [number, number, number], r: 55, h: 30, c: '#265c37' },
      { pos: [-175, 0, -55] as [number, number, number], r: 60, h: 35, c: '#235533' },
      { pos: [-168, 0, 62] as [number, number, number], r: 54, h: 28, c: '#1e4a2d' },
      // Distant misty ridge layer
      { pos: [-110, 0, -225] as [number, number, number], r: 95, h: 68, c: '#28464b' },
      { pos: [50, 0, -235] as [number, number, number], r: 105, h: 74, c: '#2c4c52' },
      { pos: [195, 0, -180] as [number, number, number], r: 85, h: 58, c: '#28464b' },
    ],
    []
  );

  // Distant outer neighborhood / hostel & township silhouettes
  const outerBuildings = useMemo(
    () => [
      { pos: [-122, 5, -35] as [number, number, number], size: [18, 10, 22] as [number, number, number], c: '#475569' },
      { pos: [-124, 6.5, 18] as [number, number, number], size: [16, 13, 20] as [number, number, number], c: '#64748b' },
      { pos: [124, 5.5, -55] as [number, number, number], size: [20, 11, 18] as [number, number, number], c: '#475569' },
      { pos: [122, 4.5, 42] as [number, number, number], size: [16, 9, 24] as [number, number, number], c: '#52525b' },
      { pos: [-55, 5, -122] as [number, number, number], size: [24, 10, 14] as [number, number, number], c: '#475569' },
      { pos: [55, 6, -124] as [number, number, number], size: [22, 12, 14] as [number, number, number], c: '#64748b' },
    ],
    []
  );

  return (
    <group>
      {/* Dynamic Sky Dome */}
      <mesh scale={[460, 460, 460]}>
        <sphereGeometry args={[1, 32, 24]} />
        <shaderMaterial
          attach="material"
          args={[skyShader]}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Atmospheric Fog */}
      <fog attach="fog" args={[cfg.fogColor, cfg.fogNear, cfg.fogFar]} />

      {/* Climate Lighting */}
      <hemisphereLight args={[cfg.hemiSky, cfg.hemiGround, cfg.hemiIntensity]} />
      <directionalLight
        position={cfg.sunPos}
        intensity={cfg.sunIntensity}
        color={cfg.sunColor}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={10}
        shadow-camera-far={280}
        shadow-camera-left={-120}
        shadow-camera-right={120}
        shadow-camera-top={120}
        shadow-camera-bottom={-120}
        shadow-bias={-0.0004}
      />
      <directionalLight
        position={[-65, 40, -55]}
        intensity={climate === 'night' ? 0.25 : 0.42}
        color="#60a5fa"
      />

      {/* Night Stars */}
      {climate === 'night' && (
        <Stars radius={210} depth={60} count={2500} factor={4.5} saturation={0.2} fade />
      )}

      {/* Drifting Clouds */}
      {climate !== 'night' && (
        <DriftingClouds color={cfg.cloudColor} opacity={cfg.cloudOpacity} />
      )}

      {/* Monsoon Animated Rain */}
      {climate === 'monsoon' && <RainSystem />}

      {/* =====================================================================
          OUTER VARALE COUNTRYSIDE & SURROUNDING WORLD
         ===================================================================== */}
      {/* Rolling Sahyadri Hills */}
      {hills.map((hill, idx) => (
        <mesh
          key={`hill-${idx}`}
          position={[hill.pos[0], -2, hill.pos[2]]}
          receiveShadow
        >
          <coneGeometry args={[hill.r, hill.h, 20]} />
          <meshStandardMaterial color={hill.c} roughness={0.96} />
        </mesh>
      ))}

      {/* Outer Approach Highway & East-West Collector Road outside Gate */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 145]} receiveShadow>
        <planeGeometry args={[18, 130]} />
        <meshStandardMaterial color="#1f2530" roughness={climate === 'monsoon' ? 0.25 : 0.85} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 118]} receiveShadow>
        <planeGeometry args={[320, 14]} />
        <meshStandardMaterial color="#1f2530" roughness={climate === 'monsoon' ? 0.25 : 0.85} />
      </mesh>

      {/* College Bus Bay Shelter Outside Main Gate */}
      <group position={[22, 0, 108]}>
        <mesh position={[0, 0.15, 0]} receiveShadow>
          <boxGeometry args={[10, 0.3, 4.2]} />
          <meshStandardMaterial color="#64748b" />
        </mesh>
        <mesh position={[0, 3.1, 0]} castShadow>
          <boxGeometry args={[9.6, 0.25, 3.6]} />
          <meshStandardMaterial color="#0ea5e9" metalness={0.4} roughness={0.35} />
        </mesh>
        {[-4, 0, 4].map((bx) => (
          <mesh key={bx} position={[bx, 1.5, -1.3]} castShadow>
            <cylinderGeometry args={[0.12, 0.12, 3, 8]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} />
          </mesh>
        ))}
      </group>

      {/* Scenic Varale Pond / Rainwater Lake on East Outer Perimeter */}
      <group position={[126, 0.05, -8]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[24, 32]} />
          <meshStandardMaterial
            color={climate === 'sunset' ? '#0c4a6e' : '#0284c7'}
            emissive={climate === 'night' ? '#075985' : '#0369a1'}
            emissiveIntensity={climate === 'night' ? 0.35 : 0.18}
            roughness={0.12}
            metalness={0.6}
          />
        </mesh>
        <mesh position={[0, -0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[23.5, 26, 32]} />
          <meshStandardMaterial color="#78716c" roughness={0.9} />
        </mesh>
      </group>

      {/* Outer Neighborhood / Hostel Buildings */}
      {outerBuildings.map((b, i) => (
        <mesh key={`outer-bldg-${i}`} position={b.pos} castShadow receiveShadow>
          <boxGeometry args={b.size} />
          <meshStandardMaterial color={b.c} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
};
