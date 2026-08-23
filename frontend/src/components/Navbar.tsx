import React from 'react';
import { Cpu, Sparkles, FileText } from 'lucide-react';

interface NavbarProps {
  llmProvider: string;
  totalCandidates: number;
}

export const Navbar: React.FC<NavbarProps> = ({ llmProvider, totalCandidates }) => {
  return (
    <header className="w-full border-b border-slate-800/80 bg-slate-950/60 backdrop-blur-md sticky top-0 z-40 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-teal-400 p-0.5 shadow-lg shadow-indigo-500/20">
            <div className="h-full w-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-indigo-400" />
            </div>
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              Smart Resume Screener
            </h1>
            <p className="text-xs text-slate-400">AI-Powered Resume Parsing & Matching</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 border border-slate-800 text-xs text-slate-300">
            <Cpu className="h-3.5 w-3.5 text-teal-400 animate-pulse" />
            <span>LLM Engine: <strong className="text-teal-300">{llmProvider}</strong></span>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300">
            <FileText className="h-3.5 w-3.5 text-indigo-400" />
            <span>Resumes Parsed: <strong>{totalCandidates}</strong></span>
          </div>
        </div>
      </div>
    </header>
  );
};
