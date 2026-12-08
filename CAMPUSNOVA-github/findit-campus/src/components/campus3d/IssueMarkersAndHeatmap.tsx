import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import {
  CampusIssue,
  HeatmapCluster,
  SEVERITY_COLORS,
  ViewMode,
} from '../../types/campus';

interface IssueMarkersAndHeatmapProps {
  issues: CampusIssue[];
  heatmapClusters: HeatmapCluster[];
  viewMode: ViewMode;
  selectedIssueId: string | null;
  selectedClusterId: string | null;
  onSelectIssue: (issue: CampusIssue) => void;
  onSelectCluster: (cluster: HeatmapCluster) => void;
  isReportingMode: boolean;
  hoverPoint: THREE.Vector3 | null;
  pendingPin: [number, number, number] | null;
}

const IssuePin: React.FC<{
  issue: CampusIssue;
  isSelected: boolean;
  onClick: () => void;
}> = ({ issue, isSelected, onClick }) => {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const spawnScaleRef = useRef(0.05);

  const color = SEVERITY_COLORS[issue.severity];
  const isResolved = issue.status === 'Resolved';
  const offsetSeed = useMemo(
    () => (issue.coordX + issue.coordZ) * 0.13,
    [issue.coordX, issue.coordZ]
  );

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime() + offsetSeed;

    // Smooth pop-in & hover scale animation
    const targetScale = hovered || isSelected ? 1.22 : 1.0;
    spawnScaleRef.current = THREE.MathUtils.lerp(spawnScaleRef.current, targetScale, dt * 8);
    if (rootRef.current) {
      rootRef.current.scale.setScalar(spawnScaleRef.current);
    }

    if (headRef.current) {
      headRef.current.position.y = 2.65 + Math.sin(t * 2.4) * 0.22;
      headRef.current.rotation.y = t * 0.95;
    }

    if (ringRef.current) {
      const phase = (t * 0.75) % 1;
      const pulse = 1 + phase * 1.5;
      ringRef.current.scale.set(pulse, pulse, 1);
      const mat = ringRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - phase) * (isResolved ? 0.22 : 0.72);
    }

    if (outerRingRef.current) {
      const phase2 = (t * 0.75 + 0.5) % 1;
      const pulse2 = 1 + phase2 * 1.5;
      outerRingRef.current.scale.set(pulse2, pulse2, 1);
      const mat2 = outerRingRef.current.material as THREE.MeshBasicMaterial;
      mat2.opacity = (1 - phase2) * (isResolved ? 0.15 : 0.48);
    }
  });

  return (
    <group
      ref={rootRef}
      position={[issue.coordX, 0.1, issue.coordZ]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Brushed Collar Pedestal */}
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.55, 0.75, 0.14, 20]} />
        <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.25} />
      </mesh>

      {/* Glowing Ground Base Disc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <circleGeometry args={[0.95, 24]} />
        <meshBasicMaterial color={color} transparent opacity={isResolved ? 0.24 : 0.55} />
      </mesh>

      {/* Dual Pulsating Ground Rings */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <ringGeometry args={[0.85, 1.12, 28]} />
        <meshBasicMaterial color={color} transparent opacity={0.65} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={outerRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <ringGeometry args={[0.85, 1.05, 28]} />
        <meshBasicMaterial color={color} transparent opacity={0.45} side={THREE.DoubleSide} />
      </mesh>

      {/* Vertical Glowing Stem */}
      <mesh position={[0, 1.35, 0]}>
        <cylinderGeometry args={[0.06, 0.08, 2.4, 10]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isResolved ? 0.25 : 1.2}
          metalness={0.3}
        />
      </mesh>

      {/* Floating Faceted Pin Head + Halo Ring */}
      <group ref={headRef} position={[0, 2.65, 0]}>
        <mesh castShadow>
          <octahedronGeometry args={[isSelected || hovered ? 0.8 : 0.65, 0]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={isSelected || hovered ? 1.85 : isResolved ? 0.3 : 1.25}
            roughness={0.18}
            metalness={0.4}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.95, 0.05, 8, 24]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={1.1}
            transparent
            opacity={0.75}
          />
        </mesh>
      </group>

      {/* Subtle Vertical Light Beacon for Critical Active Issues */}
      {issue.severity === 'Critical' && !isResolved && (
        <mesh position={[0, 7.5, 0]}>
          <cylinderGeometry args={[0.14, 0.55, 14, 12, 1, true]} />
          <meshBasicMaterial
            color="#ef4444"
            transparent
            opacity={0.14}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}

      {/* Quick Hover Tooltip */}
      {hovered && !isSelected && (
        <Html position={[0, 4.3, 0]} center distanceFactor={36} style={{ pointerEvents: 'none' }}>
          <div className="px-2.5 py-1.5 rounded-xl bg-slate-950/92 border border-white/20 text-[11px] text-white whitespace-nowrap shadow-2xl backdrop-blur-md">
            <span
              className="inline-block w-2 h-2 rounded-full mr-1.5"
              style={{ backgroundColor: color }}
            />
            <span className="font-semibold">{issue.title}</span>
            <span className="ml-1.5 text-slate-400">({issue.severity})</span>
          </div>
        </Html>
      )}
    </group>
  );
};

const HeatmapHotspot: React.FC<{
  cluster: HeatmapCluster;
  isSelected: boolean;
  onClick: () => void;
}> = ({ cluster, isSelected, onClick }) => {
  const groupRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const appearRef = useRef(0.05);

  const colorHex = useMemo(() => {
    switch (cluster.tier) {
      case 'critical':
        return '#ef4444';
      case 'high':
        return '#f97316';
      case 'medium':
        return '#eab308';
      default:
        return '#22c55e';
    }
  }, [cluster.tier]);

  const radius = 8 + cluster.intensity * 13;

  const radialMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: new THREE.Color(colorHex) },
        uIntensity: { value: 0.72 + cluster.intensity * 0.45 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uIntensity;
        varying vec2 vUv;
        void main() {
          float dist = distance(vUv, vec2(0.5)) * 2.0;
          float alpha = exp(-dist * dist * 3.4) * uIntensity;
          vec3 core = mix(uColor, vec3(1.0, 0.95, 0.75), smoothstep(0.45, 0.0, dist) * 0.55);
          gl_FragColor = vec4(core, clamp(alpha, 0.0, 0.95));
        }
      `,
    });
  }, [colorHex, cluster.intensity]);

  useFrame(({ clock }, delta) => {
    // Smooth entrance transition when switching to Heatmap View
    appearRef.current = THREE.MathUtils.lerp(appearRef.current, 1, Math.min(delta, 0.05) * 6);
    if (groupRef.current) {
      groupRef.current.scale.set(appearRef.current, appearRef.current, appearRef.current);
    }
    if (pulseRef.current) {
      const s = 1 + Math.sin(clock.getElapsedTime() * 2.3 + cluster.x * 0.1) * 0.08;
      pulseRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group
      ref={groupRef}
      position={[cluster.x, 0.16, cluster.z]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Radial Glowing Ground Heatmap */}
      <mesh ref={pulseRef} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[radius * 2, radius * 2]} />
        <primitive object={radialMaterial} attach="material" />
      </mesh>

      {/* Outer Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <ringGeometry args={[radius * 0.45, radius * 0.48, 36]} />
        <meshBasicMaterial color={colorHex} transparent opacity={0.55} />
      </mesh>

      {/* Volumetric Density Column */}
      <mesh position={[0, 3.5 + cluster.intensity * 6, 0]}>
        <cylinderGeometry
          args={[0.25, 1.5 + cluster.intensity * 1.4, 7 + cluster.intensity * 12, 18, 1, true]}
        />
        <meshBasicMaterial
          color={colorHex}
          transparent
          opacity={isSelected ? 0.44 : 0.25}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Interactive Hotspot Badge */}
      <Html
        position={[0, 8 + cluster.intensity * 11, 0]}
        center
        distanceFactor={62}
        zIndexRange={[20, 0]}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClick();
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap backdrop-blur-md border transition-all cursor-pointer shadow-xl ${
            isSelected
              ? 'bg-slate-900/95 border-cyan-400 text-white scale-110'
              : 'bg-slate-950/85 border-white/20 text-slate-100 hover:border-cyan-400/70'
          }`}
        >
          <span
            className="inline-block w-2 h-2 rounded-full mr-1.5"
            style={{ backgroundColor: colorHex }}
          />
          {cluster.count} {cluster.count === 1 ? 'Report' : 'Reports'}
          <span className="text-slate-400 font-normal ml-1">({cluster.locationName})</span>
        </button>
      </Html>
    </group>
  );
};

export const IssueMarkersAndHeatmap: React.FC<IssueMarkersAndHeatmapProps> = ({
  issues,
  heatmapClusters,
  viewMode,
  selectedIssueId,
  selectedClusterId,
  onSelectIssue,
  onSelectCluster,
  isReportingMode,
  hoverPoint,
  pendingPin,
}) => {
  const reticleRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (reticleRef.current) {
      reticleRef.current.rotation.y = clock.getElapsedTime() * 1.6;
    }
  });

  return (
    <group>
      {/* Normal Campus View: Individual Severity Markers */}
      {viewMode === 'normal' &&
        issues.map((issue) => (
          <IssuePin
            key={issue.id}
            issue={issue}
            isSelected={selectedIssueId === issue.id}
            onClick={() => onSelectIssue(issue)}
          />
        ))}

      {/* Issue Heatmap View: Glowing Density Hotspots */}
      {viewMode === 'heatmap' &&
        heatmapClusters.map((cluster) => (
          <HeatmapHotspot
            key={cluster.id}
            cluster={cluster}
            isSelected={selectedClusterId === cluster.id}
            onClick={() => onSelectCluster(cluster)}
          />
        ))}

      {/* Reporting Mode: Live Placement Reticle */}
      {isReportingMode && hoverPoint && !pendingPin && (
        <group ref={reticleRef} position={[hoverPoint.x, 0.14, hoverPoint.z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.2, 1.55, 32]} />
            <meshBasicMaterial color="#22d3ee" transparent opacity={0.9} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.45, 20]} />
            <meshBasicMaterial color="#22d3ee" transparent opacity={0.65} />
          </mesh>
          <mesh position={[0, 1.6, 0]}>
            <octahedronGeometry args={[0.6, 0]} />
            <meshStandardMaterial
              color="#22d3ee"
              emissive="#22d3ee"
              emissiveIntensity={1.6}
              transparent
              opacity={0.85}
            />
          </mesh>
        </group>
      )}

      {/* Pending Report Pin Preview while modal is open */}
      {pendingPin && (
        <group position={[pendingPin[0], 0.15, pendingPin[2]]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.3, 1.85, 32]} />
            <meshBasicMaterial color="#f97316" transparent opacity={0.95} />
          </mesh>
          <mesh position={[0, 1.5, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 2.8, 8]} />
            <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={1.5} />
          </mesh>
          <mesh position={[0, 3.0, 0]}>
            <octahedronGeometry args={[0.75, 0]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.8} />
          </mesh>
        </group>
      )}
    </group>
  );
};
