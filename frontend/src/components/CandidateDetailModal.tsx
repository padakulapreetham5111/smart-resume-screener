import React, { useState } from 'react';
import type { Candidate, ScreeningReport } from '../types';
import { X, CheckCircle2, XCircle, Sparkles, Award, FileText, Briefcase, GraduationCap, Star } from 'lucide-react';

interface CandidateDetailModalProps {
  candidate: Candidate;
  report?: ScreeningReport;
  onClose: () => void;
  onToggleShortlist: (reportId: string, current: boolean) => void;
}

export const CandidateDetailModal: React.FC<CandidateDetailModalProps> = ({
  candidate,
  report,
  onClose,
  onToggleShortlist
}) => {
  const [activeTab, setActiveTab] = useState<'analysis' | 'resume'>('analysis');

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 md:p-6 overflow-y-auto">
      <div className="glass-panel w-full max-w-4xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-800 flex items-start justify-between bg-slate-950/60">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-tr from-indigo-500 to-teal-400 p-0.5 shadow-lg">
              <div className="h-full w-full bg-slate-950 rounded-[14px] flex items-center justify-center text-white font-extrabold text-2xl">
                {candidate.candidateName.charAt(0)}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-extrabold text-white">{candidate.candidateName}</h2>
                {report && (
                  <button
                    onClick={() => onToggleShortlist(report.id, report.shortlisted)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 border transition ${
                      report.shortlisted
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-amber-300'
                    }`}
                  >
                    <Star className={`h-3.5 w-3.5 ${report.shortlisted ? 'fill-amber-400 text-amber-400' : ''}`} />
                    {report.shortlisted ? 'Shortlisted' : 'Shortlist Candidate'}
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {candidate.email} • {candidate.phone} • {candidate.experienceYears} Years Experience
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950/30 px-6">
          <button
            onClick={() => setActiveTab('analysis')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition ${
              activeTab === 'analysis'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="h-4 w-4" /> AI Screening Breakdown
          </button>

          <button
            onClick={() => setActiveTab('resume')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition ${
              activeTab === 'resume'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="h-4 w-4" /> Raw Resume Text
          </button>
        </div>

        {/* Modal Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {activeTab === 'analysis' ? (
            report ? (
              <>
                {/* Score & Recommendation Banner */}
                <div className="glass-panel p-5 bg-gradient-to-r from-slate-900 via-indigo-950/30 to-slate-900 border-indigo-500/30 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Overall Fit Rating</span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 via-indigo-300 to-purple-400">
                        {report.matchScore}
                      </span>
                      <span className="text-lg text-slate-400 font-semibold">/ 10</span>
                      <span className="text-sm font-medium text-slate-400 ml-2">({report.matchPercentage}% match)</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Recommendation</span>
                    <span className={`px-4 py-1.5 rounded-full text-sm font-bold border inline-block ${
                      report.recommendation === 'Strong Hire' ? 'badge-strong' :
                      report.recommendation === 'Interview' ? 'badge-interview' :
                      report.recommendation === 'Reconsider' ? 'badge-reconsider' : 'badge-reject'
                    }`}>
                      {report.recommendation}
                    </span>
                  </div>
                </div>

                {/* Justification */}
                <div className="glass-panel p-5 border-slate-800">
                  <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                    <Award className="h-4 w-4 text-indigo-400" /> AI Executive Summary & Justification
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                    {report.justification}
                  </p>
                </div>

                {/* Skill Alignment */}
                <div className="glass-panel p-5 border-slate-800">
                  <h3 className="text-sm font-bold text-white mb-4">Skills Matrix Analysis</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Matched */}
                    <div className="p-4 rounded-xl bg-teal-950/20 border border-teal-500/30">
                      <h4 className="text-xs font-bold text-teal-400 uppercase flex items-center gap-1.5 mb-2">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Matched Skills ({report.skillAnalysis.matched.length})
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {report.skillAnalysis.matched.map((s, i) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-teal-500/20 text-teal-200 text-xs font-medium border border-teal-500/30">
                            {s}
                          </span>
                        ))}
                        {report.skillAnalysis.matched.length === 0 && (
                          <span className="text-xs text-slate-500">None explicitly matched</span>
                        )}
                      </div>
                    </div>

                    {/* Missing */}
                    <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30">
                      <h4 className="text-xs font-bold text-rose-400 uppercase flex items-center gap-1.5 mb-2">
                        <XCircle className="h-3.5 w-3.5" /> Missing Skills ({report.skillAnalysis.missing.length})
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {report.skillAnalysis.missing.map((s, i) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-200 text-xs font-medium border border-rose-500/30">
                            {s}
                          </span>
                        ))}
                        {report.skillAnalysis.missing.length === 0 && (
                          <span className="text-xs text-slate-500">All required skills present!</span>
                        )}
                      </div>
                    </div>

                    {/* Bonus */}
                    <div className="p-4 rounded-xl bg-purple-950/20 border border-purple-500/30">
                      <h4 className="text-xs font-bold text-purple-400 uppercase flex items-center gap-1.5 mb-2">
                        <Sparkles className="h-3.5 w-3.5" /> Bonus / Additional Skills ({report.skillAnalysis.bonus.length})
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {report.skillAnalysis.bonus.map((s, i) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-200 text-xs font-medium border border-purple-500/30">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Experience & Education Fit */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="glass-panel p-4 border-slate-800">
                    <h4 className="text-xs font-bold text-slate-300 uppercase flex items-center gap-2 mb-2">
                      <Briefcase className="h-4 w-4 text-indigo-400" /> Experience Fit
                    </h4>
                    <p className="text-xs text-slate-300 bg-slate-950/40 p-3 rounded-lg border border-slate-800/60">
                      {report.experienceFit}
                    </p>
                  </div>

                  <div className="glass-panel p-4 border-slate-800">
                    <h4 className="text-xs font-bold text-slate-300 uppercase flex items-center gap-2 mb-2">
                      <GraduationCap className="h-4 w-4 text-teal-400" /> Education & Degree Fit
                    </h4>
                    <p className="text-xs text-slate-300 bg-slate-950/40 p-3 rounded-lg border border-slate-800/60">
                      {report.educationFit}
                    </p>
                  </div>
                </div>

                {/* Key Strengths & Concerns */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="glass-panel p-4 border-teal-500/20 bg-teal-950/10">
                    <h4 className="text-xs font-bold text-teal-300 uppercase mb-2">Key Candidate Strengths</h4>
                    <ul className="space-y-1.5">
                      {report.keyStrengths.map((str, i) => (
                        <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                          <span className="text-teal-400 font-bold">•</span> {str}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="glass-panel p-4 border-amber-500/20 bg-amber-950/10">
                    <h4 className="text-xs font-bold text-amber-300 uppercase mb-2">Potential Risk Factors / Concerns</h4>
                    <ul className="space-y-1.5">
                      {report.keyConcerns.map((con, i) => (
                        <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                          <span className="text-amber-400 font-bold">•</span> {con}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-12 text-slate-400">
                This candidate has not been screened against the selected job description yet.
              </div>
            )
          ) : (
            <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 font-mono text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">
              {candidate.rawText}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
