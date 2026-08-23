import React, { useState } from 'react';
import { Briefcase, Plus, ChevronDown } from 'lucide-react';
import type { JobDescription } from '../types';

interface JobSelectorProps {
  jobDescriptions: JobDescription[];
  selectedJd: JobDescription | null;
  onSelectJd: (jd: JobDescription) => void;
  onCreateJd: (newJd: Partial<JobDescription>) => Promise<void>;
}

export const JobSelector: React.FC<JobSelectorProps> = ({
  jobDescriptions,
  selectedJd,
  onSelectJd,
  onCreateJd
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [requiredSkills, setRequiredSkills] = useState('');
  const [minExp, setMinExp] = useState('3');
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !text) return;

    setLoading(true);
    try {
      await onCreateJd({
        title,
        department,
        requiredSkills: requiredSkills.split(',').map(s => s.trim()).filter(Boolean),
        minExperienceYears: Number(minExp),
        text
      });
      setIsModalOpen(false);
      setTitle('');
      setText('');
      setRequiredSkills('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel p-6 mb-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Briefcase className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Target Job Description</h2>
            <p className="text-xs text-slate-400">Select position to evaluate candidate fit against</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[260px]">
            <select
              value={selectedJd?.id || ''}
              onChange={(e) => {
                const found = jobDescriptions.find(j => j.id === e.target.value);
                if (found) onSelectJd(found);
              }}
              className="w-full appearance-none bg-slate-900 border border-slate-700/80 rounded-xl px-4 py-2.5 pr-10 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition"
            >
              {jobDescriptions.map(jd => (
                <option key={jd.id} value={jd.id}>
                  {jd.title} ({jd.department})
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="btn-secondary text-sm"
          >
            <Plus className="h-4 w-4" /> Add Custom JD
          </button>
        </div>
      </div>

      {selectedJd && (
        <div className="mt-4 pt-4 border-t border-slate-800/80 text-xs text-slate-300">
          <div className="flex flex-wrap items-center gap-4 mb-2">
            <span className="text-slate-400">Req Experience: <strong className="text-white">{selectedJd.minExperienceYears}+ Yrs</strong></span>
            <span className="text-slate-400">Core Skills:</span>
            <div className="flex flex-wrap gap-1.5">
              {selectedJd.requiredSkills.map((skill, i) => (
                <span key={i} className="px-2 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-[11px]">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-xl p-6 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
              <h3 className="text-lg font-bold text-white">Create Job Description</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Job Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senior Frontend Engineer"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Department</label>
                  <input
                    type="text"
                    placeholder="e.g. Product"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Min Experience (Years)</label>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    value={minExp}
                    onChange={(e) => setMinExp(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Required Skills (Comma separated)</label>
                <input
                  type="text"
                  placeholder="React, TypeScript, GraphQL, Node.js"
                  value={requiredSkills}
                  onChange={(e) => setRequiredSkills(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Full Job Description Text *</label>
                <textarea
                  rows={5}
                  required
                  placeholder="Paste responsibilities and requirements..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-secondary text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary text-sm"
                >
                  {loading ? 'Creating...' : 'Save Job Description'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
