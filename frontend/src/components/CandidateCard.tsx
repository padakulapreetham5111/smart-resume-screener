import React from 'react';
import { Star, Mail, Phone, ChevronRight, Trash2 } from 'lucide-react';
import type { Candidate, ScreeningReport } from '../types';

interface CandidateCardProps {
  candidate: Candidate;
  report?: ScreeningReport;
  onViewDetail: (candidate: Candidate, report?: ScreeningReport) => void;
  onToggleShortlist: (reportId: string, current: boolean) => void;
  onDeleteResume: (id: string) => void;
}

export const CandidateCard: React.FC<CandidateCardProps> = ({
  candidate,
  report,
  onViewDetail,
  onToggleShortlist,
  onDeleteResume
}) => {
  const getBadgeClass = (rec?: string) => {
    switch (rec) {
      case 'Strong Hire': return 'badge-strong';
      case 'Interview': return 'badge-interview';
      case 'Reconsider': return 'badge-reconsider';
      case 'Reject': return 'badge-reject';
      default: return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  const scoreColor = report
    ? report.matchScore >= 8.0 ? 'text-teal-400'
    : report.matchScore >= 6.5 ? 'text-indigo-400'
    : report.matchScore >= 4.5 ? 'text-amber-400'
    : 'text-rose-400'
    : 'text-slate-400';

  return (
    <div className="glass-card-interactive p-5 flex flex-col justify-between relative group">
      
      {/* Top Header */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-slate-800 border border-slate-700/80 flex items-center justify-center text-slate-300 font-bold text-lg">
              {candidate.candidateName.charAt(0)}
            </div>
            <div>
              <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition">
                {candidate.candidateName}
              </h3>
              <p className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                <span>{candidate.experienceYears} Yrs Exp</span> • 
                <span className="uppercase text-[10px] px-1.5 py-0.2 rounded bg-slate-800 border border-slate-700">
                  {candidate.fileType}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {report && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleShortlist(report.id, report.shortlisted);
                }}
                className={`p-2 rounded-xl border transition ${
                  report.shortlisted
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-lg shadow-amber-500/10'
                    : 'bg-slate-900 text-slate-500 border-slate-800 hover:text-amber-400'
                }`}
                title={report.shortlisted ? 'Remove from shortlist' : 'Add to shortlist'}
              >
                <Star className={`h-4 w-4 ${report.shortlisted ? 'fill-amber-400 text-amber-400' : ''}`} />
              </button>
            )}

            <button
              onClick={(e) => {
                e.stopPropagation();
                onDeleteResume(candidate.id);
              }}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-500 hover:text-rose-400 hover:border-rose-500/30 transition"
              title="Delete resume"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Contact info */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mb-4">
          <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {candidate.email}</span>
          {candidate.phone !== 'N/A' && (
            <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {candidate.phone}</span>
          )}
        </div>

        {/* Extracted Skills */}
        <div className="mb-4">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Key Skills</p>
          <div className="flex flex-wrap gap-1.5">
            {candidate.skills.slice(0, 6).map((skill, i) => {
              const isMatched = report?.skillAnalysis.matched.includes(skill);
              return (
                <span
                  key={i}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                    isMatched
                      ? 'bg-teal-500/15 text-teal-300 border-teal-500/30'
                      : 'bg-slate-800/80 text-slate-300 border-slate-700/60'
                  }`}
                >
                  {skill}
                </span>
              );
            })}
            {candidate.skills.length > 6 && (
              <span className="px-2 py-0.5 rounded-md text-[11px] bg-slate-800/40 text-slate-400">
                +{candidate.skills.length - 6} more
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Footer / Match Score Rating */}
      <div className="pt-4 border-t border-slate-800/80">
        {report ? (
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getBadgeClass(report.recommendation)}`}>
                {report.recommendation}
              </span>

              <div className="text-right">
                <span className={`text-xl font-extrabold ${scoreColor}`}>
                  {report.matchScore}
                </span>
                <span className="text-xs text-slate-400 font-medium"> / 10</span>
              </div>
            </div>

            {/* Score progress bar */}
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mb-3">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  report.matchScore >= 8.0 ? 'bg-gradient-to-r from-teal-500 to-emerald-400' :
                  report.matchScore >= 6.5 ? 'bg-gradient-to-r from-indigo-500 to-purple-400' :
                  report.matchScore >= 4.5 ? 'bg-gradient-to-r from-amber-500 to-yellow-400' :
                  'bg-gradient-to-r from-rose-500 to-red-400'
                }`}
                style={{ width: `${report.matchPercentage}%` }}
              />
            </div>

            <p className="text-xs text-slate-300 line-clamp-2 italic mb-3">
              "{report.justification}"
            </p>
          </div>
        ) : (
          <div className="py-2 text-center text-xs text-slate-500">
            Not screened for current Job Description yet
          </div>
        )}

        <button
          onClick={() => onViewDetail(candidate, report)}
          className="w-full btn-secondary justify-center text-xs py-2 mt-1"
        >
          View Full AI Breakdown <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

    </div>
  );
};
