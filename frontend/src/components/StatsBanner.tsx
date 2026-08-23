import React from 'react';
import { Users, FileCheck, Star, Award } from 'lucide-react';
import type { Analytics } from '../types';

interface StatsBannerProps {
  analytics: Analytics;
}

export const StatsBanner: React.FC<StatsBannerProps> = ({ analytics }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <div className="glass-panel p-5 flex items-center gap-4">
        <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
          <Users className="h-6 w-6" />
        </div>
        <div>
          <p className="text-xs text-slate-400 font-medium">Total Resumes</p>
          <p className="text-2xl font-bold text-white">{analytics.totalCandidates}</p>
        </div>
      </div>

      <div className="glass-panel p-5 flex items-center gap-4">
        <div className="p-3 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
          <FileCheck className="h-6 w-6" />
        </div>
        <div>
          <p className="text-xs text-slate-400 font-medium">Screened Reports</p>
          <p className="text-2xl font-bold text-white">{analytics.totalScreened}</p>
        </div>
      </div>

      <div className="glass-panel p-5 flex items-center gap-4">
        <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <Star className="h-6 w-6" />
        </div>
        <div>
          <p className="text-xs text-slate-400 font-medium">Shortlisted Candidates</p>
          <p className="text-2xl font-bold text-white">{analytics.shortlistedCount}</p>
        </div>
      </div>

      <div className="glass-panel p-5 flex items-center gap-4">
        <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
          <Award className="h-6 w-6" />
        </div>
        <div>
          <p className="text-xs text-slate-400 font-medium">Average Fit Score</p>
          <p className="text-2xl font-bold text-white">
            {analytics.averageScore} <span className="text-xs font-normal text-slate-400">/ 10</span>
          </p>
        </div>
      </div>
    </div>
  );
};
