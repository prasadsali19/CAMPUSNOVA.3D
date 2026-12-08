import { CampusBuilding, DepartmentRoom } from '../types/campus';

export const MAIN_BUILDING_DEPARTMENTS: DepartmentRoom[] = [
  {
    id: 'library-section',
    name: 'Central Library Section',
    shortName: 'Library',
    roomCode: 'LIB-G01',
    floor: 'Ground Floor • Central Wing',
    kind: 'library',
    accentColor: '#38bdf8',
    description:
      'Quiet reading hall, engineering reference stacks, digital e-journal kiosks, and collaborative study tables.',
    boardHeadline: 'CENTRAL LIBRARY & DIGITAL KNOWLEDGE CENTER',
    boardSubtitle: '18,500+ Volumes • IEEE / Springer Digital Access • Quiet Study Zone',
  },
  {
    id: 'aiml-dept',
    name: 'AIML Department',
    shortName: 'AIML Dept',
    roomCode: 'AIML-101',
    floor: 'First Floor • West Wing',
    kind: 'classroom',
    accentColor: '#a855f7',
    description:
      'Department of Artificial Intelligence & Machine Learning — smart lecture hall with GPU workstation cluster and neural-net studio.',
    boardHeadline: 'DEPT. OF AI & MACHINE LEARNING (AIML)',
    boardSubtitle: 'Deep Learning • Computer Vision • Smart Classroom 101',
  },
  {
    id: 'aids-dept',
    name: 'AI & Data Science (AIDS) Dept',
    shortName: 'AIDS Dept',
    roomCode: 'AIDS-202',
    floor: 'Second Floor • East Wing',
    kind: 'classroom',
    accentColor: '#10b981',
    description:
      'Department of Artificial Intelligence & Data Science — interactive analytics classroom and big-data visualization lab.',
    boardHeadline: 'DEPT. OF AI & DATA SCIENCE (AIDS)',
    boardSubtitle: 'Data Mining • Predictive Analytics • Smart Classroom 202',
  },
  {
    id: 'ce-dept',
    name: 'Computer Engineering (CE) Dept',
    shortName: 'CE Dept',
    roomCode: 'CE-301',
    floor: 'Second Floor • Central Wing',
    kind: 'classroom',
    accentColor: '#f97316',
    description:
      'Department of Computer Engineering — flagship lecture hall equipped with smart projection board and systems lab benches.',
    boardHeadline: 'DEPT. OF COMPUTER ENGINEERING (CE)',
    boardSubtitle: 'Algorithms • Distributed Systems • Lecture Hall 301',
  },
];

/**
 * Provisional 3D campus blueprint for:
 * Dr. D. Y. Patil College of Engineering, Pune (Varale Campus)
 *
 * Coordinate system (meters):
 * - X axis: West (-) to East (+), Campus spans -90 to +90
 * - Z axis: North (-) to South (+), Main Gate at Z = +78, Main Building at Z = -34
 */
export const CAMPUS_BOUNDS = {
  minX: -85,
  maxX: 85,
  minZ: -90,
  maxZ: 88,
};

export const GATE_CAMERA_START: [number, number, number] = [18, 21, 132];
export const GATE_CAMERA_IDLE: [number, number, number] = [0, 5.4, 97];
export const GATE_LOOK_AT: [number, number, number] = [0, 5.8, 76];

export const CAMPUS_ENTRY_POSITION: [number, number, number] = [0, 3.4, 46];
export const CAMPUS_ENTRY_LOOK_AT: [number, number, number] = [0, 4.5, -18];

export const HEATMAP_AERIAL_POSITION: [number, number, number] = [0, 92, 98];
export const HEATMAP_AERIAL_LOOK_AT: [number, number, number] = [0, 0, -4];

export const CAMPUS_BUILDINGS: CampusBuilding[] = [
  {
    id: 'main-gate',
    name: 'College Main Gate',
    shortName: 'Main Gate',
    zoneLabel: 'South Entrance Plaza',
    description:
      'Monumental main entrance archway of Dr. D. Y. Patil College of Engineering, Pune (Varale), with security cabin and automated boom barriers.',
    position: [0, 0, 78],
    size: [28, 11, 7],
    isWalkableZone: true,
    cameraViewPosition: [0, 5.2, 94],
    cameraLookAt: [0, 5.5, 76],
    accentColor: '#38bdf8',
    minimapColor: '#38bdf8',
  },
  {
    id: 'main-building',
    name: 'Main Academic Building',
    shortName: 'Main Building',
    zoneLabel: 'Central Academic Quad',
    description:
      'Iconic terracotta-red U-shaped main building of Dr. D. Y. Patil College of Engineering & Innovation (Varale), featuring projecting east/west wings, courtyard steps, and administrative wing.',
    position: [0, 0, -40],
    size: [62, 16, 30],
    cameraViewPosition: [0, 7.5, -2],
    cameraLookAt: [0, 6.5, -40],
    accentColor: '#ef4444',
    minimapColor: '#dc2626',
    floors: 3,
  },
  {
    id: 'block-a',
    name: 'Academic Block A',
    shortName: 'Block A (CS/IT)',
    zoneLabel: 'West Academic Wing',
    description:
      'Computer Science, AI & Data Science, and IT Engineering wing featuring smart classrooms, GPU labs, and project studios.',
    position: [-46, 0, 2],
    size: [24, 16, 30],
    cameraViewPosition: [-18, 8.5, 16],
    cameraLookAt: [-46, 7, 2],
    accentColor: '#06b6d4',
    minimapColor: '#06b6d4',
    floors: 3,
  },
  {
    id: 'block-b',
    name: 'Academic Block B',
    shortName: 'Block B (Mech/Civil)',
    zoneLabel: 'East Engineering Wing',
    description:
      'Mechanical, Civil, and Electronics & Telecommunication wing with CAD labs, robotics workshops, and testing bays.',
    position: [46, 0, 2],
    size: [24, 16, 30],
    cameraViewPosition: [18, 8.5, 16],
    cameraLookAt: [46, 7, 2],
    accentColor: '#60a5fa',
    minimapColor: '#3b82f6',
    floors: 3,
  },
  {
    id: 'library',
    name: 'Central Library & Innovation Hub',
    shortName: 'Library',
    zoneLabel: 'North-West Knowledge Zone',
    description:
      'Circular glass reading atrium, digital resource center, quiet study pods, and campus startup incubation lounge.',
    position: [-46, 0, -42],
    size: [22, 13, 22],
    cameraViewPosition: [-22, 8.5, -24],
    cameraLookAt: [-46, 6, -42],
    accentColor: '#a78bfa',
    minimapColor: '#8b5cf6',
    floors: 2,
  },
  {
    id: 'canteen',
    name: 'Campus Canteen & Food Court',
    shortName: 'Canteen',
    zoneLabel: 'North-East Student Plaza',
    description:
      'Multi-counter student cafeteria with shaded outdoor pergola seating, refreshment kiosks, and evening hangout terrace.',
    position: [46, 0, -42],
    size: [24, 8, 20],
    cameraViewPosition: [22, 7.5, -24],
    cameraLookAt: [46, 4, -42],
    accentColor: '#fb923c',
    minimapColor: '#f97316',
    floors: 1,
  },
  {
    id: 'parking',
    name: 'Parking Area',
    shortName: 'Parking Area',
    zoneLabel: 'South-West Mobility Zone',
    description:
      'Dedicated student two-wheeler solar sheds, faculty four-wheeler bays, EV charging points, and pedestrian crosswalk.',
    position: [-46, 0, 48],
    size: [32, 4, 28],
    isWalkableZone: true,
    cameraViewPosition: [-20, 10, 62],
    cameraLookAt: [-46, 2, 48],
    accentColor: '#facc15',
    minimapColor: '#eab308',
  },
  {
    id: 'garden',
    name: 'Central Lawn & Botanical Garden',
    shortName: 'Central Garden',
    zoneLabel: 'Main Campus Promenade',
    description:
      'Landscaped roundabout fountain plaza flanked by shaded walkways, manicured lawns, solar lamps, and student seating benches.',
    position: [0, 0, 12],
    size: [24, 3, 24],
    isWalkableZone: true,
    cameraViewPosition: [16, 7.5, 28],
    cameraLookAt: [0, 2, 12],
    accentColor: '#4ade80',
    minimapColor: '#22c55e',
  },
  {
    id: 'sports',
    name: 'Sports Court & Open Amphitheater',
    shortName: 'Sports Area',
    zoneLabel: 'South-East Recreation Zone',
    description:
      'Floodlit basketball & multi-purpose court, spectator bleachers, and open-air student amphitheater for campus fests.',
    position: [46, 0, 48],
    size: [30, 4, 28],
    isWalkableZone: true,
    cameraViewPosition: [20, 10, 62],
    cameraLookAt: [46, 2, 48],
    accentColor: '#34d399',
    minimapColor: '#10b981',
  },
];

// Solid AABB obstacles used for smooth player collision sliding
export interface SolidCollider {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export const SOLID_COLLIDERS: SolidCollider[] = [
  // Solid buildings (excluding main-building which gets precise U-shape colliders below)
  ...CAMPUS_BUILDINGS.filter((b) => !b.isWalkableZone && b.id !== 'main-building').map((b) => ({
    id: b.id,
    minX: b.position[0] - b.size[0] / 2,
    maxX: b.position[0] + b.size[0] / 2,
    minZ: b.position[2] - b.size[2] / 2,
    maxZ: b.position[2] + b.size[2] / 2,
  })),
  // U-shaped Main Academic Building colliders (left wing, center recessed block, right wing)
  { id: 'main-center', minX: -14, maxX: 14, minZ: -55, maxZ: -38 },
  { id: 'main-left-wing', minX: -32, maxX: -13, minZ: -54, maxZ: -25 },
  { id: 'main-right-wing', minX: 13, maxX: 32, minZ: -54, maxZ: -25 },
  // Main gate left & right pillars (leave central archway x in [-8.5, 8.5] open!)
  { id: 'gate-pillar-west', minX: -14, maxX: -8.5, minZ: 75.5, maxZ: 80.5 },
  { id: 'gate-pillar-east', minX: 8.5, maxX: 14, minZ: 75.5, maxZ: 80.5 },
  // Perimeter compound walls (south wall leaves gate opening [-8.5, 8.5])
  { id: 'wall-south-west', minX: -88, maxX: -14, minZ: 77, maxZ: 79.5 },
  { id: 'wall-south-east', minX: 14, maxX: 88, minZ: 77, maxZ: 79.5 },
  // Central fountain monument
  { id: 'central-fountain', minX: -4.2, maxX: 4.2, minZ: 7.8, maxZ: 16.2 },
];

/**
 * Resolves circle-vs-AABB collision with smooth wall sliding + campus perimeter clamping.
 */
export function resolvePlayerMovement(
  currentX: number,
  currentZ: number,
  nextX: number,
  nextZ: number,
  radius = 1.6
): [number, number] {
  let x = Math.max(CAMPUS_BOUNDS.minX, Math.min(CAMPUS_BOUNDS.maxX, nextX));
  let z = Math.max(CAMPUS_BOUNDS.minZ, Math.min(CAMPUS_BOUNDS.maxZ, nextZ));

  for (const box of SOLID_COLLIDERS) {
    const minX = box.minX - radius;
    const maxX = box.maxX + radius;
    const minZ = box.minZ - radius;
    const maxZ = box.maxZ + radius;

    if (x > minX && x < maxX && z > minZ && z < maxZ) {
      // Try sliding along X only or Z only
      const prevInX = currentX > minX && currentX < maxX;
      const prevInZ = currentZ > minZ && currentZ < maxZ;

      if (!prevInX && prevInZ) {
        x = currentX;
      } else if (!prevInZ && prevInX) {
        z = currentZ;
      } else {
        // Push out along shallowest axis
        const dLeft = Math.abs(x - minX);
        const dRight = Math.abs(maxX - x);
        const dTop = Math.abs(z - minZ);
        const dBottom = Math.abs(maxZ - z);
        const minPen = Math.min(dLeft, dRight, dTop, dBottom);
        if (minPen === dLeft) x = minX;
        else if (minPen === dRight) x = maxX;
        else if (minPen === dTop) z = minZ;
        else z = maxZ;
      }
    }
  }

  return [x, z];
}

/**
 * Auto-detects the closest campus location/building for any 3D coordinate.
 */
export function detectNearestLocation(x: number, z: number): CampusBuilding {
  let closest = CAMPUS_BUILDINGS[0];
  let minDist = Infinity;

  for (const b of CAMPUS_BUILDINGS) {
    const dx = x - b.position[0];
    const dz = z - b.position[2];
    const dist = Math.hypot(dx, dz);
    if (dist < minDist) {
      minDist = dist;
      closest = b;
    }
  }

  return closest;
}
