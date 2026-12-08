import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  CampusIssue,
  HeatmapCluster,
  ISSUE_CATEGORIES,
  ISSUE_SEVERITIES,
  IssueCategory,
  IssueSeverity,
  IssueStatus,
} from '../types/campus';
import { SEED_CAMPUS_ISSUES } from '../data/seedIssues';
import { CAMPUS_BUILDINGS } from '../data/campusLayout';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const STORAGE_KEY = 'findit_campus_issues_v1';

export interface NewIssueInput {
  title: string;
  category: IssueCategory;
  description: string;
  severity: IssueSeverity;
  locationName: string;
  buildingId: string;
  coordX: number;
  coordY: number;
  coordZ: number;
  imageFile?: File | null;
  reporterName?: string;
}

interface AnalyticsSummary {
  total: number;
  pending: number;
  underReview: number;
  inProgress: number;
  resolved: number;
  critical: number;
  resolutionRate: number;
  mostReportedLocation: { name: string; count: number; buildingId: string };
  byCategory: { name: string; count: number; percentage: number }[];
  bySeverity: { name: IssueSeverity; count: number }[];
  byLocation: { name: string; buildingId: string; count: number; resolved: number; pending: number }[];
  dailyTrends: { day: string; reports: number; resolved: number }[];
  resolvedVsPending: { name: string; value: number }[];
}

interface CampusContextValue {
  issues: CampusIssue[];
  loading: boolean;
  storageMode: 'supabase' | 'local';
  isAdmin: boolean;
  setDemoAdmin: (enabled: boolean) => void;
  addIssue: (input: NewIssueInput) => Promise<CampusIssue>;
  updateIssueStatus: (id: string, status: IssueStatus) => Promise<void>;
  deleteIssue: (id: string) => Promise<void>;
  resetDemoData: () => void;
  analytics: AnalyticsSummary;
  heatmapClusters: HeatmapCluster[];
}

const CampusContext = createContext<CampusContextValue | undefined>(undefined);

function mapDbRowToIssue(row: Record<string, unknown>): CampusIssue {
  return {
    id: String(row.id),
    title: String(row.title),
    category: row.category as IssueCategory,
    description: String(row.description),
    severity: row.severity as IssueSeverity,
    status: row.status as IssueStatus,
    locationName: String(row.location_name),
    buildingId: String(row.building_id || 'main-building'),
    coordX: Number(row.coord_x ?? 0),
    coordY: Number(row.coord_y ?? 0),
    coordZ: Number(row.coord_z ?? 0),
    imageUrl: row.image_url ? String(row.image_url) : undefined,
    reporterName: String(row.reporter_name || 'Campus Student'),
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

async function fileToCompressedDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(String(reader.result));
      img.onload = () => {
        const maxDim = 960;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const CampusProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [issues, setIssues] = useState<CampusIssue[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return SEED_CAMPUS_ISSUES;
  });

  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [isAdmin, setIsAdmin] = useState<boolean>(true);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('campus_issues')
          .select('*')
          .order('created_at', { ascending: false });

        if (!cancelled && !error && data && data.length > 0) {
          setIssues(data.map((r) => mapDbRowToIssue(r as Record<string, unknown>)));
        }
      } catch {
        // fallback to local issues cleanly
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(issues));
    } catch {
      // ignore quota errors
    }
  }, [issues]);

  const addIssue = async (input: NewIssueInput): Promise<CampusIssue> => {
    let imageUrl: string | undefined;

    if (input.imageFile) {
      if (isSupabaseConfigured && supabase) {
        try {
          const ext = input.imageFile.name.split('.').pop() || 'jpg';
          const filePath = `reports/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
          const { error: uploadError } = await supabase.storage
            .from('issue-images')
            .upload(filePath, input.imageFile, { upsert: false });

          if (!uploadError) {
            const { data: pub } = supabase.storage.from('issue-images').getPublicUrl(filePath);
            imageUrl = pub.publicUrl;
          }
        } catch {
          // fallback to data URL below
        }
      }

      if (!imageUrl) {
        imageUrl = await fileToCompressedDataUrl(input.imageFile);
      }
    }

    const now = new Date().toISOString();
    const localId = `ISS-${Math.floor(1000 + Math.random() * 9000)}`;

    const optimisticIssue: CampusIssue = {
      id: localId,
      title: input.title.trim(),
      category: input.category,
      description: input.description.trim(),
      severity: input.severity,
      status: 'Pending',
      locationName: input.locationName,
      buildingId: input.buildingId,
      coordX: Number(input.coordX.toFixed(2)),
      coordY: Number(input.coordY.toFixed(2)),
      coordZ: Number(input.coordZ.toFixed(2)),
      imageUrl,
      reporterName: input.reporterName?.trim() || 'Campus Student',
      createdAt: now,
      updatedAt: now,
    };

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('campus_issues')
          .insert({
            title: optimisticIssue.title,
            category: optimisticIssue.category,
            description: optimisticIssue.description,
            severity: optimisticIssue.severity,
            status: 'Pending',
            location_name: optimisticIssue.locationName,
            building_id: optimisticIssue.buildingId,
            coord_x: optimisticIssue.coordX,
            coord_y: optimisticIssue.coordY,
            coord_z: optimisticIssue.coordZ,
            image_url: imageUrl ?? null,
            reporter_name: optimisticIssue.reporterName,
          })
          .select('*')
          .single();

        if (!error && data) {
          const saved = mapDbRowToIssue(data as Record<string, unknown>);
          setIssues((prev) => [saved, ...prev]);
          return saved;
        }
      } catch {
        // fallback to optimistic local storage
      }
    }

    setIssues((prev) => [optimisticIssue, ...prev]);
    return optimisticIssue;
  };

  const updateIssueStatus = async (id: string, status: IssueStatus) => {
    const now = new Date().toISOString();
    setIssues((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status, updatedAt: now } : item))
    );

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase
          .from('campus_issues')
          .update({ status, updated_at: now })
          .eq('id', id);
      } catch {
        // already updated optimistically
      }
    }
  };

  const deleteIssue = async (id: string) => {
    setIssues((prev) => prev.filter((item) => item.id !== id));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('campus_issues').delete().eq('id', id);
      } catch {
        // already removed locally
      }
    }
  };

  const resetDemoData = () => {
    setIssues(SEED_CAMPUS_ISSUES);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_CAMPUS_ISSUES));
  };

  const analytics = useMemo<AnalyticsSummary>(() => {
    const total = issues.length;
    const pending = issues.filter((i) => i.status === 'Pending').length;
    const underReview = issues.filter((i) => i.status === 'Under Review').length;
    const inProgress = issues.filter((i) => i.status === 'In Progress').length;
    const resolved = issues.filter((i) => i.status === 'Resolved').length;
    const critical = issues.filter((i) => i.severity === 'Critical' && i.status !== 'Resolved').length;
    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

    const byCategory = ISSUE_CATEGORIES.map((cat) => {
      const count = issues.filter((i) => i.category === cat).length;
      return {
        name: cat,
        count,
        percentage: total > 0 ? Math.round((count / total) * 100) : 0,
      };
    })
      .filter((c) => c.count > 0)
      .sort((a, b) => b.count - a.count);

    const bySeverity = ISSUE_SEVERITIES.map((sev) => ({
      name: sev,
      count: issues.filter((i) => i.severity === sev).length,
    }));

    const locationMap = new Map<
      string,
      { name: string; buildingId: string; count: number; resolved: number; pending: number }
    >();
    for (const b of CAMPUS_BUILDINGS) {
      locationMap.set(b.name, {
        name: b.name,
        buildingId: b.id,
        count: 0,
        resolved: 0,
        pending: 0,
      });
    }
    for (const issue of issues) {
      const entry = locationMap.get(issue.locationName) ?? {
        name: issue.locationName,
        buildingId: issue.buildingId,
        count: 0,
        resolved: 0,
        pending: 0,
      };
      entry.count += 1;
      if (issue.status === 'Resolved') entry.resolved += 1;
      else entry.pending += 1;
      locationMap.set(issue.locationName, entry);
    }

    const byLocation = Array.from(locationMap.values()).sort((a, b) => b.count - a.count);
    const mostReportedLocation =
      byLocation[0] ?? { name: 'Parking Area', count: 0, buildingId: 'parking' };

    // 7-day trend buckets
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dailyTrends: { day: string; reports: number; resolved: number }[] = [];
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date();
      d.setDate(d.getDate() - offset);
      const dayKey = d.toISOString().slice(0, 10);
      const dayLabel = dayNames[d.getDay()];
      const dayIssues = issues.filter((i) => i.createdAt.slice(0, 10) === dayKey);
      dailyTrends.push({
        day: dayLabel,
        reports: dayIssues.length,
        resolved: dayIssues.filter((i) => i.status === 'Resolved').length,
      });
    }

    const resolvedVsPending = [
      { name: 'Resolved', value: resolved },
      { name: 'In Progress', value: inProgress },
      { name: 'Under Review', value: underReview },
      { name: 'Pending', value: pending },
    ];

    return {
      total,
      pending,
      underReview,
      inProgress,
      resolved,
      critical,
      resolutionRate,
      mostReportedLocation,
      byCategory,
      bySeverity,
      byLocation,
      dailyTrends,
      resolvedVsPending,
    };
  }, [issues]);

  const heatmapClusters = useMemo<HeatmapCluster[]>(() => {
    // Spatial clustering around reported coordinates (radius ~22m)
    const clusters: {
      locationName: string;
      buildingId: string;
      sumX: number;
      sumZ: number;
      issues: CampusIssue[];
      weight: number;
    }[] = [];

    const sevWeight: Record<IssueSeverity, number> = {
      Low: 1,
      Medium: 1.5,
      High: 2.2,
      Critical: 3.0,
    };

    for (const issue of issues) {
      const w = sevWeight[issue.severity] * (issue.status === 'Resolved' ? 0.55 : 1);
      let target = clusters.find(
        (c) =>
          c.buildingId === issue.buildingId ||
          Math.hypot(c.sumX / c.issues.length - issue.coordX, c.sumZ / c.issues.length - issue.coordZ) < 18
      );
      if (!target) {
        target = {
          locationName: issue.locationName,
          buildingId: issue.buildingId,
          sumX: 0,
          sumZ: 0,
          issues: [],
          weight: 0,
        };
        clusters.push(target);
      }
      target.sumX += issue.coordX;
      target.sumZ += issue.coordZ;
      target.issues.push(issue);
      target.weight += w;
    }

    const maxWeight = Math.max(1, ...clusters.map((c) => c.weight));

    return clusters
      .map((c, idx) => {
        const intensity = Math.min(1, c.weight / maxWeight);
        const criticalCount = c.issues.filter((i) => i.severity === 'Critical').length;
        const highCount = c.issues.filter((i) => i.severity === 'High').length;
        let tier: HeatmapCluster['tier'] = 'low';
        if (intensity >= 0.72 || c.issues.length >= 4) tier = 'critical';
        else if (intensity >= 0.48 || c.issues.length >= 3) tier = 'high';
        else if (intensity >= 0.28 || c.issues.length >= 2) tier = 'medium';

        return {
          id: `cluster-${c.buildingId}-${idx}`,
          locationName: c.locationName,
          buildingId: c.buildingId,
          x: c.sumX / c.issues.length,
          z: c.sumZ / c.issues.length,
          count: c.issues.length,
          criticalCount,
          highCount,
          intensity,
          tier,
          issues: c.issues,
        };
      })
      .sort((a, b) => b.count - a.count || b.intensity - a.intensity);
  }, [issues]);

  return (
    <CampusContext.Provider
      value={{
        issues,
        loading,
        storageMode: isSupabaseConfigured ? 'supabase' : 'local',
        isAdmin,
        setDemoAdmin: setIsAdmin,
        addIssue,
        updateIssueStatus,
        deleteIssue,
        resetDemoData,
        analytics,
        heatmapClusters,
      }}
    >
      {children}
    </CampusContext.Provider>
  );
};

export function useCampus() {
  const ctx = useContext(CampusContext);
  if (!ctx) throw new Error('useCampus must be used inside CampusProvider');
  return ctx;
}
