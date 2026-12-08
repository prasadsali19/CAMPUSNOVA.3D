import React, { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  MapPin,
  Send,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  ISSUE_CATEGORIES,
  ISSUE_SEVERITIES,
  IssueCategory,
  IssueSeverity,
  SEVERITY_COLORS,
} from '../../types/campus';
import { CAMPUS_BUILDINGS } from '../../data/campusLayout';
import { NewIssueInput } from '../../context/CampusContext';

interface ReportModalProps {
  coordinates: [number, number, number];
  defaultLocationName: string;
  defaultBuildingId: string;
  onClose: () => void;
  onSubmit: (input: NewIssueInput) => Promise<void>;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  coordinates,
  defaultLocationName,
  defaultBuildingId,
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<IssueCategory>('Infrastructure');
  const [severity, setSeverity] = useState<IssueSeverity>('High');
  const [description, setDescription] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [selectedBuildingId, setSelectedBuildingId] = useState(defaultBuildingId);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedBuilding =
    CAMPUS_BUILDINGS.find((b) => b.id === selectedBuildingId) ??
    CAMPUS_BUILDINGS.find((b) => b.name === defaultLocationName) ??
    CAMPUS_BUILDINGS[1];

  const handleFileChange = (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }
    setError(null);
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => setPreviewUrl(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a short issue title.');
      return;
    }
    if (!description.trim()) {
      setError('Please describe the problem so maintenance can locate and fix it.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        title: title.trim(),
        category,
        description: description.trim(),
        severity,
        locationName: selectedBuilding.name,
        buildingId: selectedBuilding.id,
        coordX: coordinates[0],
        coordY: coordinates[1],
        coordZ: coordinates[2],
        imageFile,
        reporterName: reporterName.trim() || 'DYPCOE Student',
      });
    } catch {
      setError('Unable to submit report. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm">
      <div className="glass-panel-bright w-full max-w-2xl rounded-3xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-orange-500/20 border border-orange-400/40 flex items-center justify-center">
              <MapPin className="w-4 h-4 text-orange-400" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-white">Report Campus Issue</h2>
              <p className="text-xs text-slate-400">
                Pin anchored at ({coordinates[0].toFixed(1)}, {coordinates[2].toFixed(1)}) •{' '}
                <span className="text-cyan-300">{selectedBuilding.name}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 md:grid-cols-12 gap-5 max-h-[80vh] overflow-y-auto">
          {/* Left Column: Fields */}
          <div className="md:col-span-7 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Issue Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Broken streetlight near Block A steps"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as IssueCategory)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-900/80 border border-white/15 text-sm text-white focus:outline-none focus:border-cyan-400"
                >
                  {ISSUE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Campus Location
                </label>
                <select
                  value={selectedBuilding.id}
                  onChange={(e) => setSelectedBuildingId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-900/80 border border-white/15 text-sm text-white focus:outline-none focus:border-cyan-400"
                >
                  {CAMPUS_BUILDINGS.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Severity Level
              </label>
              <div className="grid grid-cols-4 gap-2">
                {ISSUE_SEVERITIES.map((sev) => {
                  const active = severity === sev;
                  const color = SEVERITY_COLORS[sev];
                  return (
                    <button
                      key={sev}
                      type="button"
                      onClick={() => setSeverity(sev)}
                      className={`px-2.5 py-2 rounded-xl text-xs font-medium border flex items-center justify-center gap-1.5 transition-all ${
                        active
                          ? 'bg-white/10 text-white border-white/40 scale-[1.02]'
                          : 'bg-slate-900/60 text-slate-400 border-white/10 hover:text-white'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                      {sev}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Description *
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the exact problem, safety hazard, or maintenance needed..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Your Name / Roll Info (Optional)
              </label>
              <input
                type="text"
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                placeholder="e.g., Rohan Patil (SE Comp)"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900/80 border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          {/* Right Column: Photo Upload & Submit */}
          <div className="md:col-span-5 flex flex-col justify-between gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Upload Evidence Image
              </label>
              <label className="flex flex-col items-center justify-center w-full h-52 rounded-2xl border-2 border-dashed border-white/15 hover:border-cyan-400/60 bg-slate-900/60 cursor-pointer overflow-hidden transition group">
                {previewUrl ? (
                  <div className="relative w-full h-full">
                    <img
                      src={previewUrl}
                      alt="Issue preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-xs text-white font-medium gap-1.5">
                      <Camera className="w-4 h-4" /> Change Photo
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center text-center p-4">
                    <div className="w-11 h-11 rounded-2xl bg-cyan-500/15 flex items-center justify-center mb-2.5 group-hover:scale-105 transition">
                      <UploadCloud className="w-5 h-5 text-cyan-400" />
                    </div>
                    <p className="text-xs font-medium text-slate-200">
                      Click to upload photo
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      PNG, JPG up to 5MB
                    </p>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>

            {error && (
              <div className="px-3 py-2 rounded-xl bg-red-500/15 border border-red-400/35 text-xs text-red-300">
                {error}
              </div>
            )}

            <div className="space-y-2.5">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900/75 border border-white/10 text-xs text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">Location: {selectedBuilding.name}</span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 shadow-cyanGlow transition disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting Report...' : 'Submit Report →'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export const SuccessToastModal: React.FC<{
  issueTitle: string;
  locationName: string;
  onViewReport: () => void;
  onClose: () => void;
}> = ({ issueTitle, locationName, onViewReport, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
    <div className="glass-panel-bright max-w-sm w-full rounded-3xl p-7 text-center relative">
      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 right-4 text-slate-400 hover:text-white"
      >
        <X className="w-4 h-4" />
      </button>
      <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center mx-auto mb-4 shadow-[0_0_32px_rgba(16,185,129,0.35)]">
        <CheckCircle2 className="w-9 h-9 text-emerald-400" />
      </div>
      <h3 className="font-display font-bold text-xl text-white">Report Submitted!</h3>
      <p className="text-xs text-slate-300 mt-2 leading-relaxed">
        Thank you for helping us build a better campus.
      </p>
      <div className="mt-3 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-cyan-300">
        {issueTitle} • {locationName}
      </div>
      <div className="mt-5 flex gap-2.5">
        <button
          type="button"
          onClick={onViewReport}
          className="flex-1 py-2.5 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs transition"
        >
          View My Report →
        </button>
        <button
          type="button"
          onClick={onClose}
          className="py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 text-xs transition"
        >
          Continue
        </button>
      </div>
    </div>
  </div>
);
