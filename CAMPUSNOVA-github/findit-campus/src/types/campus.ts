export type IssueCategory =
  | 'Infrastructure'
  | 'Electrical'
  | 'Cleanliness'
  | 'Water Leakage'
  | 'Safety'
  | 'Damaged Furniture'
  | 'Parking'
  | 'Other';

export type IssueSeverity = 'Low' | 'Medium' | 'High' | 'Critical';

export type IssueStatus = 'Pending' | 'Under Review' | 'In Progress' | 'Resolved';

export type ViewMode = 'normal' | 'heatmap';

export type ClimateMode = 'sunny' | 'sunset' | 'monsoon' | 'night';

export type InteriorDepartmentId =
  | 'library-section'
  | 'aiml-dept'
  | 'aids-dept'
  | 'ce-dept';

export interface DepartmentRoom {
  id: InteriorDepartmentId;
  name: string;
  shortName: string;
  roomCode: string;
  floor: string;
  kind: 'library' | 'classroom';
  accentColor: string;
  description: string;
  boardHeadline: string;
  boardSubtitle: string;
}

export type ExperiencePhase = 'loading' | 'gate' | 'entering' | 'explore';

export interface CampusIssue {
  id: string;
  title: string;
  category: IssueCategory;
  description: string;
  severity: IssueSeverity;
  status: IssueStatus;
  locationName: string;
  buildingId: string;
  coordX: number;
  coordY: number;
  coordZ: number;
  imageUrl?: string;
  reporterName: string;
  createdAt: string;
  updatedAt: string;
}

export interface BuildingBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface CampusBuilding {
  id: string;
  name: string;
  shortName: string;
  zoneLabel: string;
  description: string;
  position: [number, number, number];
  size: [number, number, number]; // width, height, depth for footprint/collision
  isWalkableZone?: boolean; // true for open areas like garden/parking/sports
  cameraViewPosition: [number, number, number];
  cameraLookAt: [number, number, number];
  accentColor: string;
  minimapColor: string;
  floors?: number;
}

export interface HeatmapCluster {
  id: string;
  locationName: string;
  buildingId: string;
  x: number;
  z: number;
  count: number;
  criticalCount: number;
  highCount: number;
  intensity: number; // 0..1 normalized
  tier: 'low' | 'medium' | 'high' | 'critical';
  issues: CampusIssue[];
}

export const ISSUE_CATEGORIES: IssueCategory[] = [
  'Infrastructure',
  'Electrical',
  'Cleanliness',
  'Water Leakage',
  'Safety',
  'Damaged Furniture',
  'Parking',
  'Other',
];

export const ISSUE_SEVERITIES: IssueSeverity[] = ['Low', 'Medium', 'High', 'Critical'];

export const ISSUE_STATUSES: IssueStatus[] = [
  'Pending',
  'Under Review',
  'In Progress',
  'Resolved',
];

export const SEVERITY_COLORS: Record<IssueSeverity, string> = {
  Low: '#22c55e',
  Medium: '#eab308',
  High: '#f97316',
  Critical: '#ef4444',
};

export const STATUS_COLORS: Record<IssueStatus, string> = {
  Pending: '#f97316',
  'Under Review': '#38bdf8',
  'In Progress': '#eab308',
  Resolved: '#22c55e',
};
