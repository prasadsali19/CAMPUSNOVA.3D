import React from 'react';
import { CAMPUS_BUILDINGS } from '../../data/campusLayout';
import { CampusBuilding, CampusIssue, SEVERITY_COLORS } from '../../types/campus';

interface MinimapProps {
  pose: { x: number; z: number; yaw: number };
  issues: CampusIssue[];
  selectedBuildingId: string | null;
  onSelectBuilding: (b: CampusBuilding) => void;
}

export const Minimap: React.FC<MinimapProps> = ({
  pose,
  issues,
  selectedBuildingId,
  onSelectBuilding,
}) => {
  // Map world x ∈ [-90, 90], z ∈ [-95, 95] -> SVG 0..160
  const mapX = (wx: number) => ((wx + 90) / 180) * 160;
  const mapY = (wz: number) => ((wz + 95) / 190) * 160;

  const px = Math.max(8, Math.min(152, mapX(pose.x)));
  const py = Math.max(8, Math.min(152, mapY(pose.z)));
  const deg = (pose.yaw * 180) / Math.PI;

  return (
    <div className="glass-panel rounded-2xl p-2.5 w-[176px] select-none hidden sm:block">
      <div className="flex items-center justify-between mb-1.5 px-1">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
          Campus Radar
        </span>
        <span className="text-[9px] font-mono text-slate-400">
          {Math.round(pose.x)}, {Math.round(pose.z)}
        </span>
      </div>
      <div className="relative rounded-xl overflow-hidden bg-[#0a1322] border border-white/10">
        <svg viewBox="0 0 160 160" className="w-full h-auto block">
          {/* Campus Road Grid */}
          <rect x="74" y="65" width="12" height="90" fill="#1e293b" />
          <rect x="18" y="96" width="124" height="8" fill="#1e293b" />
          <rect x="18" y="61" width="124" height="8" fill="#1e293b" />
          <rect x="53" y="25" width="7" height="105" fill="#1e293b" />
          <rect x="100" y="25" width="7" height="105" fill="#1e293b" />

          {/* Buildings & Zones */}
          {CAMPUS_BUILDINGS.map((b) => {
            const w = Math.max(8, (b.size[0] / 180) * 160);
            const h = Math.max(6, (b.size[2] / 190) * 160);
            const bx = mapX(b.position[0]) - w / 2;
            const by = mapY(b.position[2]) - h / 2;
            const active = selectedBuildingId === b.id;

            return (
              <g
                key={b.id}
                onClick={() => onSelectBuilding(b)}
                className="cursor-pointer"
              >
                <rect
                  x={bx}
                  y={by}
                  width={w}
                  height={h}
                  rx={b.id === 'garden' || b.id === 'library' ? 10 : 3}
                  fill={b.isWalkableZone ? `${b.minimapColor}33` : `${b.minimapColor}66`}
                  stroke={active ? '#22d3ee' : b.minimapColor}
                  strokeWidth={active ? 1.8 : 0.8}
                />
              </g>
            );
          })}

          {/* Issue Dots */}
          {issues.map((issue) => (
            <circle
              key={issue.id}
              cx={mapX(issue.coordX)}
              cy={mapY(issue.coordZ)}
              r={issue.severity === 'Critical' ? 2.6 : 1.9}
              fill={SEVERITY_COLORS[issue.severity]}
              opacity={issue.status === 'Resolved' ? 0.4 : 0.92}
            />
          ))}

          {/* Player Position + Facing Cone */}
          <g transform={`translate(${px}, ${py}) rotate(${deg})`}>
            <polygon points="0,-12 -6,4 6,4" fill="rgba(34,211,238,0.28)" />
            <circle cx="0" cy="0" r="3.6" fill="#22d3ee" stroke="#0f172a" strokeWidth="1.2" />
          </g>
        </svg>
      </div>
      <div className="mt-1.5 text-[10px] text-slate-400 text-center">
        Click any zone to fly there
      </div>
    </div>
  );
};
