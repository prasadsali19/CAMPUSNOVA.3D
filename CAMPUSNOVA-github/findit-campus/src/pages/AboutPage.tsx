import React from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Compass,
  Database,
  Flame,
  Info,
  Layers,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { Navbar } from '../components/ui/Navbar';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#060a11] text-slate-100 pb-24">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-28 space-y-8">
        {/* Hero Card */}
        <section className="glass-panel-bright rounded-3xl p-7 sm:p-10 relative overflow-hidden">
          <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 text-xs font-medium mb-4">
            <Info className="w-3.5 h-3.5" />
            Smart Campus Digital Twin & Maintenance Intelligence
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-white">
            About <span className="text-cyan-400">FindIt Campus</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-3 max-w-3xl leading-relaxed">
            Built for <strong>Dr. D. Y. Patil College of Engineering, Pune (Varale)</strong>,
            FindIt Campus transforms static issue forms into an interactive 3D campus exploration,
            spatial problem reporting, and real-time hotspot analytics platform.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/?explore=1"
              className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs sm:text-sm transition"
            >
              Launch 3D Campus →
            </Link>
            <Link
              to="/dashboard"
              className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 font-semibold text-xs sm:text-sm transition"
            >
              Open Admin Dashboard
            </Link>
          </div>
        </section>

        {/* Provisional Model Transparency Notice */}
        <section className="glass-panel rounded-2xl p-5 border-amber-400/30 bg-amber-500/5 flex items-start gap-3.5">
          <Building2 className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            <strong className="text-amber-300">Provisional 3D Architectural Layout:</strong>{' '}
            Because official architectural CAD/photogrammetry models of the Varale campus were
            not supplied, the 3D gate, academic blocks, library, canteen, parking area, garden,
            and sports zones are an illustrative provisional layout designed for spatial issue
            mapping and hackathon demonstration.
          </div>
        </section>

        {/* Core Capabilities */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              icon: Compass,
              title: 'Cinematic Gate & 3D Exploration',
              desc: 'GSAP drone fly-in through the college entrance gate, WASD/Arrow movement with collision sliding, mouse drag & PointerLock FPS look, scroll zoom, and interactive minimap.',
            },
            {
              icon: MapPin,
              title: 'Direct 3D Issue Pinning',
              desc: 'Click anywhere on campus roads, plazas, or zones to anchor a severity-colored 3D marker, auto-detect the nearest building, attach photo evidence, and submit.',
            },
            {
              icon: Flame,
              title: 'Spatial 3D Issue Heatmap',
              desc: 'Aggregates live reports into weighted spatial hotspots with GLSL radial glow shaders, pulsing density columns, and ranked Most Reported Locations.',
            },
            {
              icon: ShieldCheck,
              title: 'Admin Analytics & Triage',
              desc: 'Recharts analytics dashboard tracking total, pending, resolved, and critical issues, daily trends, image inspection, status updates, and resolution rates.',
            },
          ].map((item) => (
            <div key={item.title} className="glass-panel rounded-2xl p-5">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center mb-3">
                <item.icon className="w-5 h-5 text-cyan-400" />
              </div>
              <h2 className="font-display font-bold text-base text-white">{item.title}</h2>
              <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </section>

        {/* Tech Stack & Supabase Guide */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center gap-2 text-sm font-display font-bold text-white mb-3">
              <Layers className="w-4 h-4 text-cyan-400" />
              Technology Stack
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                'React 18 + Vite',
                'TypeScript',
                'Three.js',
                'React Three Fiber',
                'Drei',
                'GSAP',
                'Tailwind CSS',
                'Lucide Icons',
                'Supabase',
                'Recharts',
                'React Router',
              ].map((tech) => (
                <span
                  key={tech}
                  className="px-3 py-1 rounded-full bg-slate-900/90 border border-white/10 text-xs text-slate-300"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center gap-2 text-sm font-display font-bold text-white mb-3">
              <Database className="w-4 h-4 text-emerald-400" />
              Supabase Integration
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Run <code className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">supabase/schema.sql</code> in
              your Supabase SQL Editor to create the <code className="text-cyan-300">campus_issues</code> table,
              RLS policies, and <code className="text-cyan-300">issue-images</code> storage bucket, then add{' '}
              <code className="text-cyan-300">VITE_SUPABASE_URL</code> &{' '}
              <code className="text-cyan-300">VITE_SUPABASE_ANON_KEY</code> to <code className="text-cyan-300">.env</code>.
              Without env vars, the app persists seamlessly in local storage.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};
